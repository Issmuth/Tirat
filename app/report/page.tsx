'use client';

import { ClipboardCheck, Brain, CheckCircle, Circle, XCircle, Sparkles, Loader2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function ReportContent() {
  const searchParams = useSearchParams();
  const name = searchParams.get('name') || 'Julian Rossi';
  const role = searchParams.get('role') || 'Front Desk Senior';
  const scenario = searchParams.get('scenario') || 'Executive Suite Check-in';

  const [evaluation, setEvaluation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateReport = async () => {
      try {
        const rawTranscript = localStorage.getItem('Tirat_latest_transcript');
        const rawFrames = localStorage.getItem('Tirat_latest_frames');
        if (!rawTranscript) {
          setError("No recent transcript found to evaluate.");
          setLoading(false);
          return;
        }

        const transcripts = JSON.parse(rawTranscript);       
        let frames: string[] = [];
        try {
          if (rawFrames) frames = JSON.parse(rawFrames);
        } catch(e) {}

        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, role, scenario, transcripts, frames })        });

        if (!res.ok) {
          throw new Error("Failed to generate evaluation.");         }

        const data = await res.json();
        setEvaluation(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong while evaluating.');
      } finally {
        setLoading(false);
      }
    };

    generateReport();
  }, [name, role, scenario]);

  // Map scenario value to a readable title if needed
  const scenarioTitle = scenario === 'late-checkin' ? 'Late Night Check-in Conflict' :
                        scenario === 'spa-upsell' ? 'Upselling a Spa Package' :
                        scenario === 'concierge-greeting' ? 'The Art of Concierge Greeting' :
                        scenario === 'angry-guest' ? 'Angry Guest - Room Not Ready' :
                        scenario;

  if (loading) {
    return (
      <main className="ml-64 pt-12 pb-12 px-12 max-w-7xl w-full min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-primary">
          <Loader2 className="w-10 h-10 animate-spin" />
          <p className="font-headline font-bold text-xl">Generating Evaluation Report...</p>
          <p className="text-sm text-on-surface-variant">The AI is currently analyzing the transcript for SOP & Soft Skills.</p>
        </div>
      </main>
    );
  }

  if (error || !evaluation) {
    return (
      <main className="ml-64 pt-12 pb-12 px-12 max-w-7xl w-full min-h-screen flex items-center justify-center">
         <div className="bg-error/10 p-8 rounded-xl text-center">
            <h2 className="text-xl font-bold text-error mb-2">Evaluation Failed</h2>
            <p className="text-on-surface-variant max-w-md">{error || "Could not load the evaluation."}</p>
         </div>
      </main>
    );
  }

  // Dynamic values mapped from Gemini API Response
  const grade = evaluation.grade ?? 0;
  const strokeOffset = 226 - (226 * grade / 100);
  const strokeColor = grade >= 80 ? 'text-secondary' : grade >= 60 ? 'text-yellow-500' : 'text-error';

  return (
    <main className="ml-64 pt-12 pb-12 px-12 max-w-7xl w-full">
      {/* Header & Top Grade Section */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-secondary font-bold">Manager&apos;s Final Report</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant font-medium">Session ID: #{evaluation.session_id ? `DB-${evaluation.session_id}` : `ATM-${Math.floor(Math.random() * 9000) + 1000}`}</span>
          </div>
          <h1 className="text-4xl font-headline font-extrabold text-primary tracking-tight">{scenarioTitle}</h1>
          <p className="text-on-surface-variant max-w-lg mt-2">Employee: <strong>{name}</strong> ({role}) <br/>Evaluation of premium guest interaction and SOP compliance.</p>
        </div>
        <div className="bg-surface-container-lowest p-8 shadow-sm flex items-center gap-6 border-l-4 border-secondary min-w-[320px]">
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle className="text-outline-variant/30" cx="40" cy="40" fill="transparent" r="36" stroke="currentColor" strokeWidth="4"></circle>
              <circle className={`${strokeColor} transition-all`} cx="40" cy="40" fill="transparent" r="36" stroke="currentColor" strokeDasharray="226" style={{ strokeDashoffset: strokeOffset }} strokeWidth="4"></circle>
            </svg>
            <span className="text-3xl font-headline font-extrabold text-primary">{grade}</span>
          </div>
          <div>
            <h3 className="font-headline font-bold text-primary">Performance Grade</h3>
            <p className="text-xs uppercase tracking-widest text-secondary mt-1 font-semibold">{evaluation.verdict}</p>
          </div>
        </div>
      </div>

      {/* Five Core Metrics Grid */}
      <div className="grid grid-cols-12 gap-6 mb-12">
        {/* 1. SOP & Compliance */}
        <div className="col-span-12 lg:col-span-4 bg-surface-container-low p-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h4 className="font-headline font-bold text-lg text-primary">1. SOP & Compliance</h4>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Operational Adherence</p>
              </div>
              <ClipboardCheck className="w-6 h-6 text-secondary" />
            </div>
            <div className="space-y-4">
              {evaluation?.sop?.checklist?.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center gap-3">
                  {item.passed ? (
                     <CheckCircle className="w-5 h-5 text-secondary fill-secondary/20" />
                  ) : (
                     <XCircle className="w-5 h-5 text-error fill-error/20" />
                  )}
                  <span className={`text-sm font-medium ${item.passed ? 'text-on-surface' : 'text-on-surface-variant line-through'}`}>{item.item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-outline-variant/20">
            <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">Completion Rate: {evaluation?.sop?.score_percentage ?? 0}%</span>
          </div>
        </div>

        {/* 2. Soft Skills */}
        <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest p-8 shadow-sm">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h4 className="font-headline font-bold text-lg text-primary">2. Soft Skills & Empathy</h4>
              <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Emotional Intelligence</p>
            </div>
            <Brain className="w-6 h-6 text-secondary" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-on-surface-variant">Active Listening</span>
                <span className="font-bold text-primary">{evaluation?.soft_skills?.active_listening ?? 0}/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary transition-all" style={{ width: `${(evaluation?.soft_skills?.active_listening ?? 0) * 10}%` }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-on-surface-variant">Tone Matching</span>
                <span className="font-bold text-primary">{evaluation?.soft_skills?.tone_matching ?? 0}/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary transition-all" style={{ width: `${(evaluation?.soft_skills?.tone_matching ?? 0) * 10}%` }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-on-surface-variant">De-escalation</span>
                <span className="font-bold text-primary">{evaluation?.soft_skills?.problem_resolution ?? 0}/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-error transition-all" style={{ width: `${(evaluation?.soft_skills?.problem_resolution ?? 0) * 10}%` }}></div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 p-6 bg-primary/5 rounded-xl border border-primary/10">
            <div className="flex gap-4">
              <Sparkles className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h5 className="text-sm font-bold text-primary mb-1">AI Assessor Notes</h5>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {evaluation?.feedback_summary || "No specific feedback generated."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Visual & Non-Verbal Cues */}
        {evaluation?.visual_cues && (
          <div className="col-span-12 bg-surface-container-lowest p-8 shadow-sm">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h4 className="font-headline font-bold text-lg text-primary">3. Visual Presentation & Cues</h4>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Non-Verbal Communication</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs"> 
                  <span className="font-medium text-on-surface-variant">Eye Contact</span>
                  <span className="font-bold text-primary">{evaluation.visual_cues.eye_contact ?? 0}/10</span>       
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary transition-all" style={{ width: `${(evaluation.visual_cues.eye_contact ?? 0) * 10}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs"> 
                  <span className="font-medium text-on-surface-variant">Approachability / Smiling</span>
                  <span className="font-bold text-primary">{evaluation.visual_cues.approachability ?? 0}/10</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary transition-all" style={{ width: `${(evaluation.visual_cues.approachability ?? 0) * 10}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs"> 
                  <span className="font-medium text-on-surface-variant">Posture / Professionalism</span>
                  <span className="font-bold text-primary">{evaluation.visual_cues.posture ?? 0}/10</span>     
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary transition-all" style={{ width: `${(evaluation.visual_cues.posture ?? 0) * 10}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function Report() {
  return (
    <Suspense fallback={<div className="ml-64 pt-12 pb-12 px-12 max-w-7xl w-full">Loading...</div>}>
      <ReportContent />
    </Suspense>
  );
}
