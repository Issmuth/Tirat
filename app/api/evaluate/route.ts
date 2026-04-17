import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Parse the body
    const body = await req.json();
    let { name, role, scenario, transcripts, frames, conversationId } = body;      

    // If we have a conversationId, attempt to fetch the highly accurate transcript and timestamps from ElevenLabs
    if (conversationId) {
      try {
        const apiKey = process.env.ELEVENLABS_API_KEY;
        const elRes = await fetch(`https://api.elevenlabs.io/v1/convai/conversations/${conversationId}`, {
          headers: { 'xi-api-key': apiKey || '' }
        });
        if (elRes.ok) {
          const elData = await elRes.json();
          if (elData.transcript && elData.transcript.length > 0) {
            // Check if ElevenLabs transcript has an actual timestamp array. Sometimes it takes a few seconds or isn't available
            const hasValidTime = elData.transcript.some((t: any) => t.time_in_call_secs && t.time_in_call_secs > 0);
            
            if (hasValidTime) {
              // Map ElevenLabs transcript format to our expected schema
              transcripts = elData.transcript.map((t: any) => ({
                source: t.role === 'user' ? 'you' : 'guest',
                text: t.message,
                time: t.time_in_call_secs
              }));
            } else {
              console.warn('ElevenLabs API returned a transcript, but missing valid timestamps. Falling back to live frontend transcript.');
            }
          }
        } else {
          console.warn('Could not fetch ElevenLabs transcript, falling back to live transcript:', await elRes.text());
        }
      } catch (err) {
        console.warn('Error fetching accurate transcript, falling back to live transcript:', err);
      }
    }

    if (!transcripts || transcripts.length === 0) {
      return NextResponse.json({ error: 'No transcript provided.' }, { status: 400 });
    }

    const conversationText = transcripts.map(
      (t: any) => `${t.source === 'you' ? 'Trainee' : 'Guest'}: ${t.text}`
    ).join('\n');

    // 1. The Grounding Engine: Retrieve Custom SOPs for the scenario
    // This acts as our Dynamic Context Injection.
    let retrievedSOPContext = `
        Tirat Hospitality Core Standards:
        1. Maintain a warm, polite, and unhurried demeanor at all times.
        2. Address the guest by their surname if known.
        3. Anticipate the guest's needs before they ask.
        4. Ensure strict privacy and security for all guest info.
        5. Offer a fond farewell and an open invitation to return.
      `;

    // Attempt to load the exact SOP linked to the scenario
    let scenarioData = null;

    // The 'scenario' parameter might be the scenario_key or the UUID id
    const { data: byKey } = await supabase
      .from('scenarios')
      .select('sop_id')
      .eq('scenario_key', scenario)
      .single();

    if (byKey) {
      scenarioData = byKey;
    } else {
      // Fallback to checking by ID if scenario is a UUID
      const { data: byId } = await supabase
        .from('scenarios')
        .select('sop_id')
        .eq('id', scenario)
        .single();
      scenarioData = byId;
    }

    if (scenarioData?.sop_id) {
      const { data: sopData } = await supabase
        .from('sops')
        .select('content')
        .eq('id', scenarioData.sop_id)
        .single();
        
      if (sopData?.content) {
        retrievedSOPContext = sopData.content;
      }
    }

    // 2. The Evaluation Pipeline
    // Task A (Verification): A "Judge" agent checks the transcript against the grounded SOP.
    const judgePrompt = `You are a compliance "Judge" for Tirat Hospitality.
Review this transcript between a Trainee (${name}, ${role}) and a Guest.
Check if the trainee successfully adhered to these exact SOP standards:
${retrievedSOPContext}

Transcript:
${conversationText}

Extract exactly what SOP checklist items were tested, and whether they passed (true/false).
Output ONLY JSON in this format:
{
  "checklist": [ { "item": "Listen attentively", "passed": true } ],
  "score_percentage": 85,
  "judge_notes": "Trainee did well but missed X."
}
`;
    const judgeResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [judgePrompt],
      config: { responseMimeType: "application/json" }
    });
    const judgeData = JSON.parse(judgeResponse.text || '{}');

    // Task B (Sentiment/Tone): A "Coach" agent analyzes soft skills independently.
    const coachPrompt = `You are a "Coach" for Tirat Hospitality.
Analyze the soft skills of the Trainee in this transcript.
Pay attention to active listening, tone matching, and problem resolution.

Transcript:
${conversationText}

Output ONLY JSON in this format scoring 0-10:
{
  "active_listening": 8,
  "tone_matching": 9,
  "problem_resolution": 7,
  "coach_notes": "Great empathy, but hesitated on offering a solution."
}
`;
    const coachResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [coachPrompt],
      config: { responseMimeType: "application/json" }
    });
    const coachData = JSON.parse(coachResponse.text || '{}');

    // Process base64 frames if available (for the final visual check)
    const imageParts = (frames || []).slice(0, 10).map((b64Url: string) => {
      const base64Data = b64Url.split(',')[1];
      return {
        inlineData: {
          data: base64Data,
          mimeType: 'image/jpeg'
        }
      };
    });

    // Task C (Synthesizer): Final agent merges insights into the structured JSON schema.
    const synthesizerPrompt = `You are the Lead Assessor orchestrating the final evaluation report for Tirat Hospitality.
You have received reports from two sub-agents (Judge and Coach) reviewing the performance of:
Trainee Name: ${name}
Role: ${role}
Scenario: ${scenario}

--- JUDGE REPORT (SOP Adherence) ---
${JSON.stringify(judgeData, null, 2)}

--- COACH REPORT (Soft Skills) ---
${JSON.stringify(coachData, null, 2)}

--- TRANSCRIPT ---
${conversationText}

Look at the provided images (if any) to evaluate visual cues (eye contact, approachability, posture) on a scale of 0-10.
If no images are provided, you MUST set all visual cues scores (eye_contact, approachability, posture) to 0, and you MUST explicitly state in the feedback_summary that the camera was disabled and visual presentation could not be evaluated.

Based on the Judge and Coach reports, assign an overall grade (0-100) and a verdict ("Needs Improvement", "Meets Expectations", or "Exceeds Standards").
Provide a final, combined feedback summary.

Output ONLY JSON in this exact structure:
{
  "grade": 85,      
  "verdict": "Meets Expectations",
  "sop": {
    "score_percentage": <number 0-100>,
    "checklist": [
      { "item": "<string>", "passed": <boolean> }
    ]
  },
  "soft_skills": {
    "active_listening": <number 0-10>,
    "tone_matching": <number 0-10>,
    "problem_resolution": <number 0-10>
  },
  "visual_cues": {
    "eye_contact": <number 0-10>,
    "approachability": <number 0-10>,
    "posture": <number 0-10>
  },
  "feedback_summary": "<Combined summary of Judge notes, Coach notes, and visual presentation>",
  "turn_by_turn": [
    {
      "text": "<The exact text spoken by the Trainee>",
      "status": "<success | failure | neutral>",
      "analysis": "<Short 1-sentence floating tooltip analysis of why this response passed or failed>"
    }
  ]
}
`;

    // Use a more advanced reasoning model or fallback to flash for speed/cost balance
    const response = await ai.models.generateContent({       
      model: 'gemini-2.5-flash',
      contents: [synthesizerPrompt, ...imageParts],
      config: {
        responseMimeType: "application/json",
      }
    });

    const completionText = response.text || '{}';
    const parsedData = JSON.parse(completionText);

    // If no generic image parts are provided, nullify visual_cues so the UI skips rendering them.
    if (imageParts.length === 0) {
      delete parsedData.visual_cues;
    }

    // Sync pipeline data specifically to ensure no hallucinations on the final printout
    parsedData.sop.checklist = judgeData.checklist || parsedData.sop.checklist;
    parsedData.sop.score_percentage = judgeData.score_percentage || parsedData.sop.score_percentage;
    parsedData.soft_skills.active_listening = coachData.active_listening || parsedData.soft_skills.active_listening;
    parsedData.soft_skills.tone_matching = coachData.tone_matching || parsedData.soft_skills.tone_matching;
    parsedData.soft_skills.problem_resolution = coachData.problem_resolution || parsedData.soft_skills.problem_resolution;

    // Save the evaluation results to Supabase
    const { data: savedData, error: dbError } = await supabase
      .from('evaluations')
      .insert([
        {
          employee_name: name,
          employee_role: role,
          scenario_id: scenario,
          transcript: transcripts,
          grade: parsedData.grade,
          verdict: parsedData.verdict,
          evaluation_data: parsedData,
          conversation_id: conversationId || null,
        }
      ])
      .select()
      .single();

    if (dbError) {
      console.error('Failed to save to Supabase:', dbError);
      // We can still return the evaluation even if the DB save fails
    }

    // Attach the DB ID to the response so the frontend can reference it
    const finalResponse = { ...parsedData, session_id: savedData?.id };

    return NextResponse.json(finalResponse);

  } catch (error) {
    console.error('Error generating evaluation:', error);
    return NextResponse.json({ error: 'Evaluation failed.' }, { status: 500 });
  }
}
