'use client';

import { X, Play, Pause, RotateCcw, RotateCw, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export function EvaluationPlayer({ 
  isOpen, 
  onClose, 
  conversationId, 
  transcripts = [],
  evaluation = null
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  conversationId?: string;
  transcripts?: any[];
  evaluation?: any;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0-100
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(-1);
  const [waveform, setWaveform] = useState<number[]>(Array(48).fill(10));
  
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Reset states when opening a different recording or closing the drawer
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    setActiveSegmentIndex(-1);
  }, [conversationId, isOpen]);

  useEffect(() => {
    if (!conversationId) return;

    let isMounted = true;

    async function fetchWaveform() {
      try {
        const res = await fetch(`/api/conversations/${conversationId}/audio`);
        if (!res.ok) return;
        const arrayBuffer = await res.arrayBuffer();
        
        // Decode the audio data into raw PCM
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        
        const channelData = audioBuffer.getChannelData(0);
        const numBars = 64;
        const blockSize = Math.floor(channelData.length / numBars);
        const peaks = [];
        
        for (let i = 0; i < numBars; i++) {
          let sum = 0;
          const start = i * blockSize;
          for (let j = 0; j < blockSize; j++) {
            sum += Math.abs(channelData[start + j]);
          }
          peaks.push(sum / blockSize);
        }
        
        if (!isMounted) return;

        const maxPeak = Math.max(...peaks);
        const normalizedPeaks = peaks.map(p => Math.max(5, (p / maxPeak) * 100)); // Min 5% height
        setWaveform(normalizedPeaks);
      } catch (err) {
        console.error('Waveform error:', err);
      }
    }

    fetchWaveform();

    return () => {
      isMounted = false;
    };
  }, [conversationId]);

  // Auto-sync highlight segment based on progress
  useEffect(() => {
    if (transcripts.length === 0 || duration === 0) return;
    
    // Safety check fallback: if all timestamps are perfectly 0 or undefined, they are invalid/older transcripts.
    const hasValidTimestamps = transcripts.some(t => t.time !== undefined && t.time > 0);

    let activeIdx = -1;

    if (hasValidTimestamps) {
        // Find the current transcript based on the actual time it was uttered
        // By adding 1.5 seconds, we sync the highlight visually with the actual spoken audio
        for (let i = 0; i < transcripts.length; i++) {
            const utteranceTime = (transcripts[i].time || 0);
            if (currentTime + 1.5 >= utteranceTime) {
                activeIdx = i;
            } else {
                break;
            }
        }
    } else {
        // Fallback for older sessions with no timestamps: map linearly
        const timePercentage = currentTime / duration;
        const targetIdx = Math.floor(timePercentage * transcripts.length);
        activeIdx = Math.min(targetIdx, transcripts.length - 1);
    }
    
    setActiveSegmentIndex(activeIdx);
    
    // Optional: Auto-scroll standard behavior if desired
    // (Can be implemented with a ref to the active transcript element)
  }, [currentTime, duration, transcripts]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
    setProgress((audioRef.current.currentTime / (audioRef.current.duration || 1)) * 100);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration);
  };

  const handleProgressSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newPercentage = clickX / rect.width;
    const newTime = newPercentage * duration;
    
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(newPercentage * 100);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    // ensure x is within bounds
    setHoverX(Math.max(0, Math.min(x, rect.width)));
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setHoverX(null);
  };

  const formatTime = (timeInSecs: number) => {
    const mins = Math.floor(timeInSecs / 60);
    const secs = Math.floor(timeInSecs % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-surface/80 backdrop-blur-sm z-[100] transition-all" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-4xl bg-surface-container-lowest shadow-2xl z-[101] flex flex-col sm:flex-row border-l border-outline-variant/20 animate-in slide-in-from-right duration-300">
        
        {/* Hidden Audio Source securely hitting our proxy route */}
        {conversationId && (
          <audio 
            ref={audioRef}
            src={`/api/conversations/${conversationId}/audio`}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            crossOrigin="anonymous"
          />
        )}
        
        {/* Left Side: Media Player & Visualization */}
        <div className="flex-1 border-r border-outline-variant/20 p-8 flex flex-col bg-surface-container-low">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-headline font-bold text-xl text-primary">Session Recording</h3>
              <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mt-1">ID: {conversationId || 'N/A'}</p>
            </div>
            <button onClick={onClose} className="p-2 bg-surface-container-highest rounded-full hover:bg-outline-variant/30 transition-colors">
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center space-y-8 h-full relative w-full pt-16">
            <div className="w-full max-w-2xl px-4 mt-auto mb-12 relative flex-1 flex flex-col justify-end">
              {/* Waveform Seek Bar */}
              <div 
                ref={progressBarRef}
                onClick={handleProgressSeek}
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={handleMouseLeave}
                className="w-full flex items-center justify-center gap-[2px] h-24 cursor-pointer relative group"
              >
                {/* Tooltip */}
                {isHovering && hoverX !== null && progressBarRef.current && (
                  <div 
                    className="absolute -top-10 bg-[#111111] text-white text-xs font-bold px-3 py-1.5 rounded-full pointer-events-none transform -translate-x-1/2 z-10 shadow-md"
                    style={{ left: hoverX }}
                  >
                    {formatTime((hoverX / progressBarRef.current.offsetWidth) * duration)}
                  </div>
                )}
                
                <div className="absolute inset-0 bg-outline-variant/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none -mx-4 z-0" />
                
                {waveform.map((height, i) => {
                  const isActive = i <= (progress / 100) * waveform.length;
                  return (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-full transition-all duration-300 z-10 ${isActive ? 'bg-[#111111]' : 'bg-outline-variant/50 group-hover:bg-outline-variant/70'}`}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between mt-12 w-full">
                <div className="flex items-center gap-6">
                  <button 
                    onClick={togglePlay}
                    disabled={!conversationId}
                    className="w-14 h-14 bg-[#111111] text-white rounded-[14px] flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-black transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
                  </button>
                  
                  <button className="text-sm font-semibold text-on-surface hover:text-primary transition-colors h-14 flex items-center">
                    1.0x
                  </button>

                  <button 
                    onClick={() => audioRef.current && (audioRef.current.currentTime -= 5)}
                    className="text-on-surface-variant hover:text-primary transition-colors h-14 flex items-center"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => audioRef.current && (audioRef.current.currentTime += 5)}
                    className="text-on-surface-variant hover:text-primary transition-colors h-14 flex items-center"
                  >
                    <RotateCw className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-[17px] font-medium text-on-surface tracking-wide">
                  {formatTime(currentTime)} <span className="opacity-40 mx-1">/</span> {formatTime(duration)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Transcription */}
        <div className="w-full sm:w-[400px] flex flex-col h-full bg-surface-container-lowest">
          <div className="p-6 border-b border-outline-variant/20 bg-surface/50 backdrop-blur-md">
            <h4 className="font-headline font-bold text-primary">Live Transcript</h4>
            <p className="text-xs text-on-surface-variant mt-1">Highlighted in sync with audio</p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6 relative scroll-smooth">
            {transcripts && transcripts.length > 0 ? transcripts.map((t: any, idx: number) => {
              // Real sync utilizing the embedded `time` stamp 
              const isActive = idx === activeSegmentIndex;
              const isTrainee = t.source === 'you';
              let analysis: { status: string; analysis: string } | undefined;
              
              if (isTrainee && evaluation?.turn_by_turn) {
                 const turnMap = evaluation.turn_by_turn as any[];
                 // Simple exact text or substring match for safety
                 analysis = turnMap.find(item => item.text && (item.text === t.text || t.text.includes(item.text) || item.text.includes(t.text)));
              }

              const statusColors = {
                 success: 'bg-green-100/90 text-green-800 ring-green-500',
                 failure: 'bg-red-100/90 text-red-800 ring-red-500',
                 neutral: 'bg-gray-100/90 text-gray-800 ring-gray-400'
              };

              const bubbleColorMap = {
                 success: 'bg-green-600 text-white shadow-green-500/20 shadow-lg',
                 failure: 'bg-red-600 text-white shadow-red-500/20 shadow-lg',
                 neutral: 'bg-gray-600 text-white shadow-gray-500/20 shadow-lg'
              };

              let bubbleTheme = isTrainee 
                ? 'bg-surface-container text-on-surface' 
                : 'bg-primary/5 border border-primary/10 text-on-surface';

              if (isActive) {
                 bubbleTheme = 'bg-primary text-on-primary ring-2 ring-primary ring-offset-2 scale-[1.02] transform';
                 if (analysis && (analysis.status === 'success' || analysis.status === 'failure' || analysis.status === 'neutral')) {
                    bubbleTheme = `${bubbleColorMap[analysis.status as keyof typeof bubbleColorMap]} ring-2 ring-offset-2 scale-[1.02] transform`;
                 }
              }
              
              return (
                <div 
                  key={idx} 
                  ref={isActive ? (el) => el?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : null}
                  className={`flex flex-col max-w-[90%] ${isTrainee ? 'items-end self-end ml-auto' : 'items-start mr-auto'} transition-opacity duration-300 relative group/msg ${activeSegmentIndex !== -1 && !isActive ? 'opacity-40 hover:opacity-80' : 'opacity-100'}`}
                >
                  <span className="text-[10px] text-outline mb-1 font-label tracking-widest uppercase px-1 flex gap-2 items-center">
                    {isTrainee ? 'You' : 'Agent'}
                    {t.time !== undefined && t.time > 0 && <span className="font-bold opacity-50">{formatTime(t.time)}</span>}
                  </span>

                  {/* Floating tooltip for analysis */}
                  {isTrainee && analysis && (
                    <div className={`absolute bottom-[105%] ${isTrainee ? 'right-0' : 'left-0'} w-64 p-3 rounded-xl shadow-xl border backdrop-blur-md opacity-0 group-hover/msg:opacity-100 group-hover/msg:translate-y-[-5px] translate-y-0 transition-all duration-300 pointer-events-none z-50 ${statusColors[analysis.status as keyof typeof statusColors] || statusColors.neutral}`}>
                      <div className="flex items-start gap-2">
                         {analysis.status === 'success' && <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                         {analysis.status === 'failure' && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                         {analysis.status === 'neutral' && <Info className="w-4 h-4 shrink-0 mt-0.5" />}
                         <div className="text-xs font-medium leading-relaxed">{analysis.analysis}</div>
                      </div>
                    </div>
                  )}

                  <div 
                    className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm transition-colors duration-300 cursor-pointer ${bubbleTheme}`}
                  onClick={() => {
                     if(audioRef.current && t.time !== undefined) {
                        audioRef.current.currentTime = t.time;
                        audioRef.current.play().catch(console.error);
                        setIsPlaying(true);
                     }
                  }}>
                    {t.text}
                  </div>
                </div>
              );
            }) : (
              <div className="text-center text-on-surface-variant text-sm mt-12 italic">
                Transcript not available for this session.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
