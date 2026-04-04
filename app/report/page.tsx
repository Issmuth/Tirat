'use client';

import { ClipboardCheck, Brain, CheckCircle, Circle, XCircle, Sparkles } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ReportContent() {
  const searchParams = useSearchParams();
  const name = searchParams.get('name') || 'Julian Rossi';
  const role = searchParams.get('role') || 'Front Desk Senior';
  const scenario = searchParams.get('scenario') || 'Executive Suite Check-in';

  // Map scenario value to a readable title if needed
  const scenarioTitle = scenario === 'late-checkin' ? 'Late Night Check-in Conflict' :
                        scenario === 'spa-upsell' ? 'Upselling a Spa Package' :
                        scenario === 'concierge-greeting' ? 'The Art of Concierge Greeting' :
                        scenario === 'angry-guest' ? 'Angry Guest - Room Not Ready' :
                        scenario;

  return (
    <main className="ml-64 pt-12 pb-12 px-12 max-w-7xl w-full">
      {/* Header & Top Grade Section */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-secondary font-bold">Manager&apos;s Final Report</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant font-medium">Session ID: #ATM-4921</span>
          </div>
          <h1 className="text-4xl font-headline font-extrabold text-primary tracking-tight">{scenarioTitle}</h1>
          <p className="text-on-surface-variant max-w-lg mt-2">Employee: <strong>{name}</strong> ({role}) <br/>Evaluation of premium guest interaction and SOP compliance.</p>
        </div>
        <div className="bg-surface-container-lowest p-8 shadow-sm flex items-center gap-6 border-l-4 border-secondary min-w-[320px]">
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle className="text-outline-variant/30" cx="40" cy="40" fill="transparent" r="36" stroke="currentColor" strokeWidth="4"></circle>
              <circle className="text-secondary transition-all" cx="40" cy="40" fill="transparent" r="36" stroke="currentColor" strokeDasharray="226" strokeDashoffset="34" strokeWidth="4"></circle>
            </svg>
            <span className="text-3xl font-headline font-extrabold text-primary">85</span>
          </div>
          <div>
            <h3 className="font-headline font-bold text-primary">Performance Grade</h3>
            <p className="text-xs uppercase tracking-widest text-secondary mt-1 font-semibold">Exceeds Standards</p>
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
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-secondary fill-secondary/20" />
                <span className="text-sm font-medium text-on-surface">Identity Verification</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-secondary fill-secondary/20" />
                <span className="text-sm font-medium text-on-surface">Amenity Briefing</span>
              </div>
              <div className="flex items-center gap-3">
                <Circle className="w-5 h-5 text-outline-variant" />
                <span className="text-sm font-medium text-on-surface-variant">Safety Protocol Mention</span>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-outline-variant/20">
            <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">Completion Rate: 66%</span>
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
                <span className="font-bold text-primary">9.2/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[92%]"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-on-surface-variant">Tone Warmth</span>
                <span className="font-bold text-primary">8.5/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[85%]"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-on-surface-variant">Objection Handling</span>
                <span className="font-bold text-primary">7.1/10</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[71%]"></div>
              </div>
            </div>
          </div>
          <div className="mt-8 p-4 bg-surface-container-low rounded-lg border-l-2 border-secondary">
            <p className="text-xs text-on-surface-variant italic">&quot;{name} demonstrated excellent active listening when the guest complained about the flight delay, validating their frustration before offering solutions.&quot;</p>
          </div>
        </div>

        {/* 3. Conflict Resolution */}
        <div className="col-span-12 bg-primary text-on-primary p-8 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles className="w-32 h-32 text-secondary" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold font-headline">3</span>
              <h4 className="font-headline font-bold text-xl">Conflict Resolution & De-escalation</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h5 className="text-sm font-bold text-secondary mb-4 uppercase tracking-widest">Key Actions Taken</h5>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-sm">
                    <CheckCircle className="w-5 h-5 text-secondary shrink-0" />
                    <span className="text-on-primary-container">Acknowledged the issue immediately without making excuses.</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm">
                    <CheckCircle className="w-5 h-5 text-secondary shrink-0" />
                    <span className="text-on-primary-container">Offered a complimentary beverage while the room was prepared.</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm">
                    <XCircle className="w-5 h-5 text-error shrink-0" />
                    <span className="text-on-primary-container">Failed to provide a clear timeline for when the room would be ready.</span>
                  </li>
                </ul>
              </div>
              <div className="bg-primary-container p-6 rounded-lg">
                <h5 className="text-sm font-bold text-secondary mb-2 uppercase tracking-widest">AI Coaching Note</h5>
                <p className="text-sm text-on-primary-container leading-relaxed">When a room is not ready, guests appreciate certainty. Always provide an estimated time, even if it&apos;s conservative. &quot;I expect the room to be ready within 45 minutes&quot; is better than &quot;It will be ready soon.&quot;</p>
              </div>
            </div>
          </div>
        </div>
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
