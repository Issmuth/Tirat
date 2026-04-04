import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Parse the body
    const body = await req.json();
    const { name, role, scenario, transcripts } = body;
    
    if (!transcripts || transcripts.length === 0) {
      return NextResponse.json({ error: 'No transcript provided.' }, { status: 400 });
    }

    const conversationText = transcripts.map(
      (t: any) => `${t.source === 'you' ? 'Trainee' : 'Guest'}: ${t.text}`
    ).join('\n');

    const prompt = `You are an expert evaluator for a high-end luxury hospitality brand (Tirat). 
Your task is to review the following roleplay transcript between a trainee and an AI guest and provide a detailed evaluation.

Context: 
- Trainee Name: ${name}
- Trainee Role: ${role}
- Scenario: ${scenario}

Transcript:
${conversationText}

Evaluate their performance strictly according to these columns. Output your evaluation purely as a JSON object with this exact structure:
{
  "grade": <number 0-100 indicating the overall score>,
  "verdict": <"Needs Improvement", "Meets Expectations", or "Exceeds Standards">,
  "sop": {
    "score_percentage": <number 0-100 for operational adherence>,
    "checklist": [
      { "item": "<string item like 'Identity Verification'>", "passed": <boolean> },
      { "item": "<string item>", "passed": <boolean> },
      { "item": "<string item>", "passed": <boolean> }
    ]
  },
  "soft_skills": {
    "active_listening": <number 0-10>,
    "tone_matching": <number 0-10>,
    "problem_resolution": <number 0-10>
  },
  "feedback_summary": "<A 2-sentence summary of what the trainee did well and what needs work>"
}

Do not include markdown backticks around the JSON. Extract the JSON payload directly.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const completionText = response.text || '{}';
    return NextResponse.json(JSON.parse(completionText));

  } catch (error) {
    console.error('Error generating evaluation:', error);
    return NextResponse.json({ error: 'Evaluation failed.' }, { status: 500 });
  }
}
