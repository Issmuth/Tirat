'use client';

import { ClipboardCheck, Brain, CheckCircle, Circle, XCircle, Sparkles, Loader2, Headphones } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { EvaluationPlayer } from './EvaluationPlayer';

export function EvaluationReport({ 
  evaluation, 
  employeeName, 
  employeeRole, 
  scenarioTitle,
  conversationId,
  transcripts
}: { 
  evaluation: any, 
  employeeName?: string, 
  employeeRole?: string, 
  scenarioTitle?: string,
  conversationId?: string,
  transcripts?: any[]
}) {
  const name = employeeName || 'Unknown Trainee';
  const role = employeeRole || 'Unknown Role';
  const [isPlaying, setIsPlaying] = useState(false);
  
  if (!evaluation) return <div className="p-12 text-center text-on-surface-variant">No evaluation data available.</div>;

  const grade = evaluation.grade ?? 0;
  const strokeOffset = 226 - (226 * grade / 100);
  const strokeColor = grade >= 80 ? 'text-secondary' : grade >= 60 ? 'text-yellow-500' : 'text-error';

  return (
    <div className="pt-12 pb-12 px-12 max-w-7xl w-full mx-auto">
      {/* Header & Top Grade Section */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-secondary font-bold">Manager&apos;s Final Report</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>   
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant font-medium">Session ID: #{evaluation.session_id ? `DB-${evaluation.session_id}` : `ATM-${Math.floor(Math.random() * 9000) + 1000}`}</span>
          </div>
          <h1 className="text-4xl font-headline font-extrabold text-primary tracking-tight">{scenarioTitle}</h1>
          <p className="text-on-surface-variant max-w-lg mt-2 mb-6">Employee: <strong>{name}</strong> ({role}) <br/>Evaluation of premium guest interaction and SOP compliance.</p>
          
          <button 
            onClick={() => setIsPlaying(true)}
            className="flex items-center gap-3 px-6 py-3 bg-primary text-secondary-container rounded-xl shadow-lg hover:shadow-xl hover:bg-primary-container transition-all active:scale-95 group font-bold tracking-wide"
          >
            <Headphones className="w-5 h-5 text-secondary transition-transform group-hover:scale-110" />
            Listen to Session
          </button>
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

      {/* Embedded Player Drawer */}
      <EvaluationPlayer 
        isOpen={isPlaying} 
        onClose={() => setIsPlaying(false)} 
        conversationId={conversationId}
        transcripts={transcripts}
        evaluation={evaluation}
      />
    </div>
  );
}

