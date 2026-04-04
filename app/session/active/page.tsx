'use client';

import { Clock, Maximize2, MicOff, Mic, PhoneOff, StickyNote, User, Play, Loader2, Video } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState, useRef } from 'react';
import { useConversation, ConversationProvider } from '@elevenlabs/react';

function ActiveSessionContent() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const searchParams = useSearchParams();
  const name = searchParams.get('name') || 'Unknown Trainee';
  const role = searchParams.get('role') || 'Unknown Role';
  const scenario = searchParams.get('scenario') || 'Unknown Scenario';
  const agentId = searchParams.get('agentId') || '';

  const reportUrl = `/report?name=${encodeURIComponent(name)}&role=${encodeURIComponent(role)}&scenario=${encodeURIComponent(scenario)}`;

  // Dynamic States
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [transcripts, setTranscripts] = useState<{ source: string; text: string }[]>([]);
  const [balance, setBalance] = useState({ you: 35, guest: 65 });
  const [frames, setFrames] = useState<string[]>([]);
  const [isVideoActive, setIsVideoActive] = useState(false);

  // ElevenLabs Conversational AI Integration
  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs Agent');
      setElapsedSeconds(0);
      setTranscripts([]);
      setBalance({ you: 50, guest: 50 });
    },
    onDisconnect: () => console.log('Disconnected'),
    onMessage: (msg: any) => {
      console.log('Message Received:', msg);
      
      // Determine source and text from the ElevenLabs message object
      const source = msg.source === 'ai' ? 'guest' : 'you';
      const text = msg.message || msg.text || '';

      if (text) {
        setTranscripts((prev) => [...prev, { source, text }]);
        
        // Naive approximation for visual purposes: adjust voice balance slightly towards who is speaking
        setBalance(prev => {
           let newYou = source === 'you' ? Math.min(prev.you + 5, 80) : Math.max(prev.you - 5, 20);
           return { you: newYou, guest: 100 - newYou };
        });
      }
    },
    onError: (err) => console.error('Error:', err),
  });

  const isConnected = conversation.status === 'connected';
  const isConnecting = conversation.status === 'connecting';
  const isSpeaking = conversation.isSpeaking;

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Frame Capture Effect for Visual Evaluation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected && isVideoActive && videoRef.current && canvasRef.current) {
      interval = setInterval(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const base64Image = canvas.toDataURL('image/jpeg', 0.5); // Low quality to save memory
            setFrames(prev => [...prev, base64Image]);
          }
        }
      }, 5000); // Capture every 5 seconds
    }
    return () => clearInterval(interval);
  }, [isConnected, isVideoActive]);

  const handleStartSession = useCallback(async () => {       
    try {
      // Prompt for microphone and camera access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsVideoActive(true);
      }

      // Fetch the signed URL token securely from our API route
      const tokenResponse = await fetch('/api/agent/token'); 
      if (!tokenResponse.ok) {
        throw new Error('Failed to fetch ElevenLabs signed token. Check your environment variables.');
      }

      const { signedUrl } = await tokenResponse.json();      

      await conversation.startSession({
        signedUrl,
        clientTools: {}, // Optionally add client tools here later
        dynamicVariables: {
          trainee_name: name,
          trainee_role: role,
          scenario_description: scenario
        }
      });
    } catch (error) {
      console.error('Failed to start the conversation:', error);
      alert('Could not start conversation. Make sure microphone and camera permissions are granted.');
    }
  }, [conversation, name, role, scenario]);

  const handleEndSession = useCallback(async () => {
    if (isConnected) {
      await conversation.endSession();
    }
    
    // Stop video tracks
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }

    // Save transcript and frames to local storage before navigating    
    localStorage.setItem('Tirat_latest_transcript', JSON.stringify(transcripts));
    localStorage.setItem('Tirat_latest_frames', JSON.stringify(frames));

    // Slight delay to ensure saving before routing and give the user feedback
    setTimeout(() => {
      window.location.href = reportUrl;
    }, 300);
  }, [conversation, isConnected, transcripts, frames, reportUrl]);

  return (
    <main className="flex-grow flex flex-col pt-12 px-12 pb-24 items-center relative w-full min-h-screen bg-surface">     
      {/* Trainee Info Overlay (Top Left) */}
      <div className="absolute left-12 top-24 z-40 flex flex-col gap-6">
        <div className="glass-panel p-4 rounded-2xl border border-outline-variant/15 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />        
          </div>
          <div>
            <p className="font-headline font-bold text-primary text-sm">{name}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{role}</p>
          </div>
        </div>

        {/* Video Feed Preview */}
        <div className="glass-panel p-2 rounded-2xl border border-outline-variant/15 w-64 overflow-hidden relative shadow-lg shadow-surface-container-highest">
          <div className="aspect-video bg-surface-container-lowest rounded-xl overflow-hidden relative flex items-center justify-center">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover transition-opacity duration-500 hover:scale-105 active:scale-95 ${isVideoActive ? 'opacity-100' : 'opacity-0'}`} 
            />
            {!isVideoActive && (
              <div className="absolute flex flex-col items-center justify-center text-on-surface-variant/50">
                <Video className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-[10px] font-label uppercase tracking-widest font-bold">Camera Off</span>
              </div>
            )}
          </div>
          
          {/* Active recording indicator */}
          {isVideoActive && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-error animate-pulse"></div>
              <span className="text-[8px] font-bold text-white uppercase tracking-widest">Rec</span>
            </div>
          )}
        </div>
        
        {/* Hidden canvas for capturing frames */}
        <canvas ref={canvasRef} className="hidden" />
      </div>


      {/* Central Visualization Section */}
      <div className="flex flex-col items-center justify-center flex-grow mt-20">
        <div className={`relative w-80 h-80 rounded-full bg-white orb-glow flex items-center justify-center border border-outline-variant/20 transition-all duration-500 ${isSpeaking ? 'scale-105 shadow-primary/20 shadow-2xl' : ''}`}>
          {/* Visualization Waves */}
          {isConnected && (
            <div className="absolute inset-8 rounded-full bg-primary/5 animate-pulse"></div>
          )}
          {isConnected ? (
            <div className="z-10 flex items-end gap-2 h-20">
              <div className={`w-2 h-10 bg-primary rounded-full opacity-40 transition-all duration-300 ${isSpeaking ? 'animate-bounce' : ''}`}></div>
              <div className={`w-2 h-16 bg-primary rounded-full opacity-60 transition-all duration-300 ${isSpeaking ? 'animate-bounce delay-75' : ''}`}></div>
              <div className={`w-2 h-12 bg-primary rounded-full opacity-50 transition-all duration-300 ${isSpeaking ? 'animate-bounce delay-150' : ''}`}></div>
              <div className={`w-2 h-20 bg-secondary rounded-full transition-all duration-300 ${isSpeaking ? 'animate-bounce delay-100' : ''}`}></div>
              <div className={`w-2 h-14 bg-primary rounded-full opacity-50 transition-all duration-300 ${isSpeaking ? 'animate-bounce delay-75' : ''}`}></div>
              <div className={`w-2 h-18 bg-primary rounded-full opacity-60 transition-all duration-300 ${isSpeaking ? 'animate-bounce delay-150' : ''}`}></div>
              <div className={`w-2 h-10 bg-primary rounded-full opacity-40 transition-all duration-300 ${isSpeaking ? 'animate-bounce' : ''}`}></div>
            </div>
          ) : (
            <div className="z-10 text-primary opacity-60">
              <MicOff className="w-12 h-12 mb-2 mx-auto" />
            </div>
          )}
          
          {/* Status Label */}
          <div className="absolute -bottom-16 text-center">
            <h2 className="font-headline text-3xl font-bold text-primary tracking-tight">Guest AI</h2>
            <p className="font-label text-xs uppercase tracking-[0.2em] text-on-surface-variant opacity-60 font-medium mt-1">
              {!isConnected && !isConnecting ? 'Ready to Start' : isConnecting ? 'Connecting...' : isSpeaking ? 'Guest Speaking...' : 'Listening...'}
            </p>
          </div>
        </div>
      </div>

      {/* Minimal Metrics Overlay (Right Aligned) */}
      <div className="absolute right-12 top-1/2 -translate-y-1/2 w-80 space-y-6">
        {/* Elapsed Time */}
        <div className="glass-panel p-6 rounded-2xl border border-outline-variant/15">
          <div className="flex justify-between items-center mb-1">
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Elapsed</span>
            <Clock className="w-4 h-4 text-secondary" />
          </div>
          <div className="font-headline text-4xl font-bold tracking-tighter text-primary">{formatTime(elapsedSeconds)}</div>
        </div>

        {/* Live Metrics */}
        <div className="glass-panel p-6 rounded-2xl border border-outline-variant/15 space-y-6">
          <div>
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold block mb-4">Voice Balance</span>
            <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden flex">
              <div className="h-full bg-secondary transition-all duration-700" style={{ width: `${balance.you}%` }}></div>
              <div className="h-full bg-primary/10 transition-all duration-700" style={{ width: `${balance.guest}%` }}></div>
            </div>
            <div className="flex justify-between mt-2 font-label text-[9px] font-bold uppercase text-on-surface-variant">
              <span>You ({balance.you}%)</span>
              <span>Guest ({balance.guest}%)</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Sentiment</span>
              <div className="text-primary font-bold font-headline">{transcripts.length > 5 ? 'Engaged' : 'Professional'}</div>
            </div>
            <div>
              <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Pace</span>
              <div className="text-primary font-bold font-headline">{isSpeaking ? 'Active' : 'Calm'}</div>
            </div>
          </div>
        </div>

        {/* Integrated Transcription */}
        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/5 relative group h-48 flex flex-col">
          <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold block mb-4">Transcript</span>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4 scrollbar-hide flex flex-col justify-end">
            {transcripts.length === 0 ? (
              <div className="text-xs text-on-surface-variant/80 italic leading-relaxed text-center my-auto">Waiting for conversation to begin...</div>
            ) : (
              transcripts.slice(-8).map((t, idx) => (
                <div 
                  key={idx} 
                  className={`text-xs leading-relaxed ${t.source === 'you' ? 'text-on-surface-variant/80 italic' : 'text-primary font-semibold'}`}
                >
                  {t.source === 'you' ? 'You: ' : 'Guest: '} &quot;{t.text}&quot;
                </div>
              ))
            )}
            {/* Fade Out Gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-surface to-transparent pointer-events-none rounded-b-2xl"></div>
          </div>
          
          <button className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-4 h-4 text-primary" />
          </button>
        </div>
      </div>

      {/* Controls Dock (Subtle Bottom Bar) */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 flex items-center bg-primary/95 backdrop-blur-xl px-1 py-1 rounded-full shadow-2xl shadow-primary/20 z-50">
        <button className="flex flex-col items-center gap-1 px-8 py-3 text-white/60 hover:text-white transition-all rounded-full hover:bg-white/5">
          <MicOff className="w-5 h-5" />
          <span className="font-label text-[9px] uppercase tracking-widest font-bold">Mute</span>
        </button>
        <div className="w-px h-8 bg-white/10 mx-2"></div>
        {isConnected || isConnecting ? (
          <button 
            onClick={handleEndSession}
            disabled={isConnecting}
            className="group flex items-center gap-3 px-10 py-4 bg-secondary text-white rounded-full hover:bg-secondary/90 transition-all shadow-lg shadow-secondary/10"
          >
            {isConnecting ? <Loader2 className="w-5 h-5 fill-current animate-spin" /> : <PhoneOff className="w-5 h-5 fill-current" />}
            <span className="font-headline font-bold text-sm">{isConnecting ? 'Connecting...' : 'End Call'}</span>
          </button>
        ) : (
          <button 
            onClick={handleStartSession}
            className="group flex items-center gap-3 px-10 py-4 bg-primary text-white rounded-full hover:bg-primary/90 transition-all shadow-lg shadow-primary/10"
          >
            <Play className="w-5 h-5 fill-current" />
            <span className="font-headline font-bold text-sm">Start Session</span>
          </button>
        )}
        <div className="w-px h-8 bg-white/10 mx-2"></div>
        <button onClick={handleEndSession} className="flex flex-col items-center gap-1 px-8 py-3 text-white/60 hover:text-white transition-all rounded-full hover:bg-white/5">
          <StickyNote className="w-5 h-5" />
          <span className="font-label text-[9px] uppercase tracking-widest font-bold">Review</span>
        </button>
      </div>
    </main>
  );
}

export default function ActiveSession() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface flex items-center justify-center">Loading...</div>}>
      <ConversationProvider>
        <ActiveSessionContent />
      </ConversationProvider>
    </Suspense>
  );
}
