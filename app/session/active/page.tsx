'use client';
import { Loader } from '@/components/Loader';

import { Clock, PhoneOff, User, Play, Loader2, Video, Activity, MicOff, CheckCircle, Info, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState, useRef } from 'react';
import { useConversation, ConversationProvider } from '@elevenlabs/react';

function ActiveSessionContent() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const name = searchParams.get('name') || 'Unknown Trainee';
  const role = searchParams.get('role') || 'Unknown Role';
  const scenario = searchParams.get('scenario') || 'Unknown Scenario';
  const durationStr = searchParams.get('duration') || '10 Mins';
  
  // Extract number from "10 Mins" or default to 10
  const durationInMinutes = parseInt(durationStr.replace(/\D/g, ''), 10) || 10;
  const maxDurationInSeconds = durationInMinutes * 60;

  const employeeId = searchParams.get('id') || '';
  const agentId = searchParams.get('agentId') || '';

  const getReportUrl = (convId?: string) => {
    let url = `/evaluate?id=${encodeURIComponent(employeeId)}&name=${encodeURIComponent(name)}&role=${encodeURIComponent(role)}&scenario=${encodeURIComponent(scenario)}`;
    if (convId) {
      url += `&conversationId=${encodeURIComponent(convId)}`;
    }
    return url;
  };

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [transcripts, setTranscripts] = useState<{ source: string; text: string; time: number }[]>([]);
  const [balance, setBalance] = useState({ you: 35, guest: 65 });
  const [frames, setFrames] = useState<string[]>([]);
  const [isVideoActive, setIsVideoActive] = useState(false);

  // Use elapsed time reference so we can use it inside the onMessage callback securely
  const elapsedRef = useRef(elapsedSeconds);
  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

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
        setTranscripts((prev) => {
          // Use elapsed time as a rough timestamp for the live message
          return [...prev, { source, text, time: elapsedRef.current }];
        });
        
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

  // Auto-scroll Transcript
  useEffect(() => {
    if (transcriptContainerRef.current) {
      transcriptContainerRef.current.scrollTop = transcriptContainerRef.current.scrollHeight;
    }
  }, [transcripts]);

  // Automatically request full screen upon entering the page
  useEffect(() => {
    const enterFullScreen = async () => {
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
      } catch (err) {
        console.warn('Auto-fullscreen failed (likely due to browser gesture policy):', err);
      }
    };
    enterFullScreen();

    // Optional: exit full screen if the user manually navigates away using browser controls
    return () => {
      // We don't forcefully exit on unmount here because they might just be refreshing, 
      // but if you want to ensure it closes on unmount, you can add it. 
      // Handled primarily in handleEndSession.
    };
  }, []);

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
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
        };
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
    // Attempt to securely exit full screen mode
    if (document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(err => console.warn('Exit fullscreen failed:', err));
    }

    let convId: string | undefined = undefined;
    try {
      convId = conversation?.getId?.();
    } catch (e) {
      console.warn("Could not get conversation ID:", e);
    }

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
    const url = getReportUrl(convId);
    setTimeout(() => {
      window.location.href = url;
    }, 300);
  }, [conversation, isConnected, transcripts, frames]);

  // Enforce Scenario Duration Auto-termination
  useEffect(() => {
    if (isConnected && elapsedSeconds >= maxDurationInSeconds) {
      console.log(`Scenario maximum duration of ${maxDurationInSeconds}s reached. Ending session automatically.`);
      handleEndSession();
    }
  }, [elapsedSeconds, isConnected, maxDurationInSeconds, handleEndSession]);

  return (
    <main className="flex-grow flex flex-col p-8 items-center justify-between w-full h-[calc(100dvh-4rem)] bg-surface overflow-hidden relative">     
      <style>{`
        @keyframes pulse-bar {
          0% { transform: scaleY(0.3); opacity: 0.5; }
          100% { transform: scaleY(1.3); opacity: 1; filter: brightness(1.2); }
        }
      `}</style>
      
      {/* Top Header Information Space */}
      <div className={`w-full h-full max-w-[1600px] flex items-stretch justify-between gap-8 z-10 mt-4 transition-all duration-500 ${!isConnected && !isConnecting && !isVideoActive ? 'opacity-0 blur-md pointer-events-none' : 'opacity-100 blur-0'}`}>
        
        {/* Left Side: Trainee Info, Transcript & Video */}
        <div className="flex flex-col gap-6 w-full max-w-sm h-full pb-20">
          <div className="glass-panel p-4 rounded-2xl border border-outline-variant/30 flex items-center gap-4 bg-surface-container-lowest/80 backdrop-blur-md shadow-sm shrink-0">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-inner shrink-0">
              <User className="w-5 h-5 text-on-primary" />        
            </div>
            <div className="min-w-0">
              <p className="font-headline font-bold text-on-surface text-sm truncate">{name}</p>
              <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold truncate">{role}</p>
            </div>
          </div>

          {/* Moved Live Transcript to the Left Side Panel */}
          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest/80 backdrop-blur-md shadow-sm flex-1 flex flex-col relative group min-h-0 overflow-hidden h-full">
             <div className="flex items-center justify-between mb-3 border-b border-outline-variant/20 pb-3 shrink-0">
               <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold">Live Transcript</span>
               <Activity className="w-4 h-4 text-secondary animate-pulse" />
             </div>
             <div ref={transcriptContainerRef} className="flex-1 overflow-y-auto space-y-3 scrollbar-hide flex flex-col pr-2 overflow-x-hidden pb-8 scroll-smooth">
              {transcripts.length === 0 ? (
                <div className="text-xs text-on-surface-variant italic text-center my-auto flex h-full items-center justify-center">Awaiting voice input...</div>
              ) : (
                transcripts.map((t, idx) => (
                  <div 
                    key={idx} 
                    className={`text-xs leading-relaxed px-4 py-2.5 rounded-2xl w-fit max-w-[90%] shadow-sm ${t.source === 'you' ? 'bg-surface-container text-on-surface self-end rounded-tr-sm' : 'bg-primary/10 text-primary font-semibold self-start rounded-tl-sm'}`}
                  >
                    {t.text}
                  </div>
                ))
              )}
             </div>
             {/* Fade Out Gradient */}
             <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-surface-container-lowest to-transparent pointer-events-none rounded-b-2xl"></div>
          </div>

          {/* Video Feed Preview */}
          <div className="glass-panel p-2 rounded-2xl border border-outline-variant/30 overflow-hidden relative shadow-md bg-surface-container-lowest/80 backdrop-blur-md shrink-0">
            <div className="aspect-video bg-surface-container-highest rounded-xl overflow-hidden relative flex items-center justify-center">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoActive ? 'opacity-100' : 'opacity-0'}`} 
              />
              {!isVideoActive && (
                <div className="absolute flex flex-col items-center justify-center text-on-surface-variant/70">
                  <Video className="w-8 h-8 mb-2 opacity-50" />
                  <span className="text-[10px] font-label uppercase tracking-widest font-bold">Camera Off</span>
                </div>
              )}
            </div>
            
            {/* Active recording indicator */}
            {isVideoActive && (
              <div className="absolute top-4 right-4 flex items-center gap-2 bg-on-surface/80 backdrop-blur-md px-2 py-1 rounded-full shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-error animate-pulse"></div>
                <span className="text-[8px] font-bold text-surface uppercase tracking-widest">Rec</span>
              </div>
            )}
          </div>
          
          {/* Hidden canvas for capturing frames */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Right Side: Elapsed & Live Metrics */}
        <div className="flex flex-col gap-6 w-full max-w-sm h-full pb-20">
          {/* Elapsed Time */}
          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest/80 backdrop-blur-md shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Elapsed Time</span>
              <Clock className="w-4 h-4 text-secondary" />
            </div>
            <div className="font-headline text-4xl font-extrabold tracking-tighter text-primary">{formatTime(elapsedSeconds)}</div>
          </div>

          {/* Live Metrics */}
          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest/80 backdrop-blur-md shadow-sm space-y-6">
            <div>
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold block mb-4">Voice Balance</span>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden flex">
                <div className="h-full bg-secondary transition-all duration-700" style={{ width: `${balance.you}%` }}></div>
                <div className="h-full bg-primary transition-all duration-700" style={{ width: `${balance.guest}%` }}></div>
              </div>
              <div className="flex justify-between mt-2 font-label text-[9px] font-bold uppercase text-on-surface-variant">
                <span>You ({balance.you}%)</span>
                <span>Guest ({balance.guest}%)</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Sentiment</span>
                <div className="text-secondary font-bold font-headline">{transcripts.length > 5 ? 'Engaged' : 'Professional'}</div>
              </div>
              <div>
                <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Pace</span>
                <div className="text-secondary font-bold font-headline">{isSpeaking ? 'Active' : 'Calm'}</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Center Visualization Focus Space */}
      <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-0 w-full pointer-events-none">
        
        {/* Pre-Session Briefing Overlay */}
        {!isConnected && !isConnecting && !isVideoActive && (
          <div className="pointer-events-auto w-full max-w-xl bg-surface-container-lowest/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-outline-variant/30 p-8 flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-500 z-50 mb-12">
            <div className="flex items-center gap-4 border-b border-outline-variant/20 pb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Info className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-headline text-2xl font-bold text-on-surface">Session Briefing</h3>
                <p className="text-sm font-medium text-on-surface-variant">Review these parameters before starting.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3 bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
                <CheckCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-on-surface mb-1">Scenario: {scenario === 'Unknown Scenario' ? 'Guest Evaluation' : scenario}</p>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">The AI Agent will initiate the conversation once ready. Wait for it to prompt you, then say <strong className="text-on-surface">"Start"</strong> or <strong className="text-on-surface">"Begin"</strong> to officially kick off the roleplay.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
                <Video className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-on-surface mb-1">Camera & Mic Required</p>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">Ensure you are sitting in a quiet, well-lit environment. Your camera will capture periodic frames for visual sentiment evaluation alongside your voice.</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 mt-2 px-4">
              <ShieldAlert className="w-4 h-4 text-error shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant/80 leading-relaxed">Clicking "Start Session" below will request your browser's permissions before connecting your credentials to our live evaluation server.</p>
            </div>
          </div>
        )}

        {/* Visualizer UI (Hidden during brief) */}
        {(isConnected || isConnecting || isVideoActive) && (
          <div className={`relative w-[360px] h-[360px] rounded-full bg-surface-container-lowest flex items-center justify-center border-[8px] border-surface-container-highest transition-all duration-700 mb-8 mx-auto shadow-2xl pointer-events-auto ${isSpeaking ? 'scale-105 shadow-primary/20 ring-8 ring-primary/5' : ''} ${isConnected ? 'ring-4 ring-secondary/10' : ''}`}>
          {isConnected ? (
            <div className="z-10 flex items-center justify-center gap-2 h-32 w-full px-10">
              {Array.from({ length: 24 }).map((_, i) => {
                const isCenter = i > 6 && i < 17;
                const minHeight = isSpeaking ? (isCenter ? 40 : 20) + Math.random() * 50 : 12 + Math.random() * 8;
                const animSpeed = isSpeaking ? 0.3 + Math.random() * 0.4 : 2;
                return (
                  <div
                    key={i}
                    className="w-2 rounded-full bg-primary transition-all duration-300"
                    style={{
                      height: `${minHeight}px`,
                      animation: isSpeaking || isConnected ? `pulse-bar ${animSpeed}s ease-in-out infinite alternate` : 'none',
                      animationDelay: `${Math.random()}s`,
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="z-10 text-on-surface-variant/40 flex flex-col items-center">
              <MicOff className="w-12 h-12 mb-3" />
            </div>
          )}
          
          {/* Status Label */}
          <div className="absolute -bottom-16 text-center w-[200%]">
            <h2 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight bg-surface-container-lowest/80 backdrop-blur-sm inline-block px-6 py-2 rounded-full shadow-sm">{scenario === 'Unknown Scenario' ? 'Guest AI' : scenario}</h2>
            <p className={`font-label text-[10px] uppercase tracking-[0.2em] font-bold mt-3 transition-colors ${isConnected ? 'text-secondary' : 'text-on-surface-variant'}`}>
              {!isConnected && !isConnecting ? 'Ready to Start Session' : isConnecting ? 'Connecting to Agent...' : isSpeaking ? 'Guest Speaking...' : 'Listening...'}
            </p>
          </div>
        </div>
        )}
      </div>

      {/* Controls Dock */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-inverse-surface backdrop-blur-xl p-2 rounded-full shadow-2xl z-50 border border-white/10">
        {isConnected || isConnecting ? (
          <button 
            onClick={handleEndSession}
            disabled={isConnecting}
            className="group flex flex-row items-center gap-3 px-12 py-4 bg-error text-white rounded-full hover:bg-error/90 transition-all shadow-md min-w-[240px] justify-center"
          >
            {isConnecting ? <Loader2 className="w-5 h-5 fill-current animate-spin" /> : <PhoneOff className="w-5 h-5 fill-current" />}
            <span className="font-headline font-bold text-sm tracking-wide">{isConnecting ? 'Connecting...' : 'End Session'}</span>
          </button>
        ) : (
          <button 
            onClick={handleStartSession}
            className="group flex flex-row items-center gap-3 px-12 py-4 bg-primary text-on-primary rounded-full hover:bg-primary/95 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 min-w-[240px] justify-center"
          >
            <Play className="w-5 h-5 fill-current" />
            <span className="font-headline font-bold text-sm tracking-wide">Start Session</span>
          </button>
        )}
      </div>
    </main>
  );
}

export default function ActiveSession() {
  return (
    <Suspense fallback={<Loader message="Loading Session" fullScreen={true} />}>
      <ConversationProvider>
        <ActiveSessionContent />
      </ConversationProvider>
    </Suspense>
  );
}
