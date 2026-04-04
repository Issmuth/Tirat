'use client';

import { Clock, Maximize2, MicOff, Mic, PhoneOff, StickyNote, User, Play, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useConversation, ConversationProvider } from '@elevenlabs/react';

function ActiveSessionContent() {
  const searchParams = useSearchParams();
  const name = searchParams.get('name') || 'Unknown Trainee';
  const role = searchParams.get('role') || 'Unknown Role';
  const scenario = searchParams.get('scenario') || 'Unknown Scenario';
  const agentId = searchParams.get('agentId') || '';

  const reportUrl = `/report?name=${encodeURIComponent(name)}&role=${encodeURIComponent(role)}&scenario=${encodeURIComponent(scenario)}`;

  // ElevenLabs Conversational AI Integration
  const conversation = useConversation({
    onConnect: () => console.log('Connected to ElevenLabs Agent'),
    onDisconnect: () => console.log('Disconnected'),
    onMessage: (msg) => console.log('Message Received:', msg),
    onError: (err) => console.error('Error:', err),
  });

  const isConnected = conversation.status === 'connected';
  const isConnecting = conversation.status === 'connecting';
  const isSpeaking = conversation.isSpeaking;

  const handleStartSession = useCallback(async () => {
    try {
      // Prompt for microphone access
      await navigator.mediaDevices.getUserMedia({ audio: true });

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
      alert('Could not start conversation. Make sure microphone permissions are granted and environment variables are set.');
    }
  }, [conversation, name, role, scenario]);

  const handleEndSession = useCallback(async () => {
    if (isConnected) {
      await conversation.endSession();
    }
  }, [conversation, isConnected]);

  return (
    <main className="flex-grow flex flex-col pt-12 px-12 pb-24 items-center relative w-full min-h-screen bg-surface">
      {/* Trainee Info Overlay (Top Left) */}
      <div className="absolute left-12 top-24 z-40">
        <div className="glass-panel p-4 rounded-2xl border border-outline-variant/15 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-headline font-bold text-primary text-sm">{name}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{role}</p>
          </div>
        </div>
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
          <div className="font-headline text-4xl font-bold tracking-tighter text-primary">08:42</div>
        </div>

        {/* Live Metrics */}
        <div className="glass-panel p-6 rounded-2xl border border-outline-variant/15 space-y-6">
          <div>
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold block mb-4">Voice Balance</span>
            <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden flex">
              <div className="h-full bg-secondary w-[35%] transition-all"></div>
              <div className="h-full bg-primary/10 w-[65%] transition-all"></div>
            </div>
            <div className="flex justify-between mt-2 font-label text-[9px] font-bold uppercase text-on-surface-variant">
              <span>You (35%)</span>
              <span>Guest (65%)</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Sentiment</span>
              <div className="text-primary font-bold font-headline">Professional</div>
            </div>
            <div>
              <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mb-1 block">Pace</span>
              <div className="text-primary font-bold font-headline">Calm</div>
            </div>
          </div>
        </div>

        {/* Integrated Transcription */}
        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/5 relative group">
          <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold block mb-4">Transcript</span>
          <div className="space-y-4 max-h-32 overflow-hidden relative">
            <div className="text-xs text-on-surface-variant/80 italic leading-relaxed">&quot;I&apos;m looking for a room that has a view of the garden...&quot;</div>
            <div className="text-xs text-primary font-semibold leading-relaxed">&quot;Of course, Mr. Henderson. Our Garden Suites offer a panoramic view of the botanical courtyard...&quot;</div>
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-surface to-transparent pointer-events-none"></div>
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
        <Link href={reportUrl} className="flex flex-col items-center gap-1 px-8 py-3 text-white/60 hover:text-white transition-all rounded-full hover:bg-white/5">
          <StickyNote className="w-5 h-5" />
          <span className="font-label text-[9px] uppercase tracking-widest font-bold">Review</span>
        </Link>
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
