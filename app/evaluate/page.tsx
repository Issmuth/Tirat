'use client';
import { Loader } from '@/components/Loader';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense, useRef } from 'react';
import { Loader2 } from 'lucide-react';

function EvaluateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const name = searchParams.get('name') || 'Unknown';
  const role = searchParams.get('role') || 'Unknown';
  const scenario = searchParams.get('scenario') || 'Unknown';
  const employeeId = searchParams.get('id') || '';
  const conversationId = searchParams.get('conversationId') || '';

  const [status, setStatus] = useState('Analyzing transcript...');
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const generateReport = async () => {
      if (started.current) return;
      started.current = true;
      try {
        const rawTranscript = localStorage.getItem('Tirat_latest_transcript');
        const rawFrames = localStorage.getItem('Tirat_latest_frames');
        if (!rawTranscript) {
          setError('No recent transcript found to evaluate.');
          return;
        }

        setStatus('Running multimodal analysis with Gemini...');
        const transcripts = JSON.parse(rawTranscript);
        let frames: string[] = [];
        try {
          if (rawFrames) frames = JSON.parse(rawFrames);
        } catch(e) {}

        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, role, scenario, transcripts, frames, conversationId })   
        });

        if (!res.ok) {
          throw new Error('Failed to generate evaluation.');
        }

        setStatus('Saving results...');
        const data = await res.json();
        
        let targetId = employeeId;
        if (!targetId || targetId === 'undefined') {
            targetId = encodeURIComponent(name); // fallback to name
        }

        router.push(`/staff/${targetId}?session=${data.session_id}`);
        
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong while evaluating.');
      }
    };

    if (name !== 'Unknown') {
      generateReport();
    }
  }, [name, role, scenario, employeeId, router]);

  if (error) {
    return (
      <div className="ml-64 flex-1 flex flex-col items-center justify-center p-24 bg-surface min-h-screen">
        <div className="text-center max-w-sm">
          <h2 className="text-error font-bold mb-2 text-xl">Evaluation Failed</h2>
          <p className="text-on-surface-variant text-sm mb-6">{error}</p>
          <button onClick={() => router.push('/session')} className="bg-primary text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-primary-container transition-colors">Return to Session</button>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 flex-1 flex flex-col items-center justify-center p-24 bg-surface min-h-screen">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <h2 className="font-headline font-extrabold text-2xl text-primary animate-pulse">Processing AI Evaluation</h2>
        <p className="text-on-surface-variant text-sm font-medium tracking-wide bg-surface-container-low px-4 py-2 rounded-full">{status}</p>
      </div>
    </div>
  );
}

export default function EvaluatePage() {
  return (
    <Suspense fallback={<Loader message="Evaluating..." fullScreen={true} />}>
      <EvaluateContent />
    </Suspense>
  );
}
