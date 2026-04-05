'use client';

import { useState, useEffect } from 'react';
import { X, Info } from 'lucide-react';

interface Props {
  pageKey: string;
  title: string;
  message: string;
}

export function OnboardingMessage({ pageKey, title, message }: Props) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(`tirat_onboarding_${pageKey}`);
    if (!dismissed) {
      setIsVisible(true);
    }
  }, [pageKey]);

  if (!isVisible) return null;

  const dismiss = () => {
    localStorage.setItem(`tirat_onboarding_${pageKey}`, 'true');
    setIsVisible(false);
  };

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 flex gap-4 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500 relative">
      <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
        <Info className="w-4 h-4" />
      </div>
      <div className="pr-6">
        <h3 className="font-headline font-bold text-sm text-primary mb-1">{title}</h3>
        <p className="text-sm text-on-surface-variant leading-relaxed">{message}</p>
      </div>
      <button 
        onClick={dismiss}
        className="absolute top-4 right-4 p-1.5 text-on-surface-variant hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
