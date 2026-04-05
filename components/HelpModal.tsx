'use client';

import { X, LayoutDashboard, BookOpen, PlayCircle, FileText, Users } from 'lucide-react';
import { useEffect } from 'react';

export function HelpModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 opacity-100 transition-opacity">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 md:p-8 flex justify-between items-start border-b border-outline-variant/20 bg-surface-container-lowest shrink-0">
          <div>
            <h2 className="font-headline text-3xl font-extrabold text-primary">Platform Guide</h2>
            <p className="text-secondary tracking-widest uppercase font-bold text-[10px] mt-2">How to use Tirat Training</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant hover:text-primary active:scale-95"
          >
            <X className="w-5 h-5 shrink-0" />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto bg-surface">
          <p className="text-on-surface-variant leading-relaxed text-sm md:text-base mb-8">
            Welcome to Tirat Training, an AI-powered simulation platform designed to evaluate and improve your team's soft skills and SOP adherence. Here's a quick overview of the core features.
          </p>

          <div className="grid gap-4">
            <div className="flex gap-5 p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 transition-colors group">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-primary mb-1">Dashboard</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Your central hub to view team metrics aggregated from all past sessions. Instantly track average proficiency across tone matching, active listening, and specific micro-skills. Identify coaching opportunities seamlessly.
                </p>
              </div>
            </div>

            <div className="flex gap-5 p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 transition-colors group">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-primary mb-1">Scenario Library</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Access a growing registry of role-playable customer interactions mapped to internal property protocols. Learn the objective bounds and expectations the AI uses to grade an employee against specific scenarios.
                </p>
              </div>
            </div>

            <div className="flex gap-5 p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 transition-colors group">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <PlayCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-primary mb-1">Create Training Session</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Ready to practice? Launch a new live simulated role-play by selecting a scenario and an employee. Employees will go voice-to-voice against fully autonomous dynamic AI "guests" using Gemini's latest API.
                </p>
              </div>
            </div>

            <div className="flex gap-5 p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/30 transition-colors group">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-primary mb-1">Reports & Directory</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Review fully transparent and automated evaluations returned immediately after every training. Dive into specific employee records, aggregate a staff member's total runs, and compare enactments across time.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 md:px-8 md:py-6 border-t border-outline-variant/20 bg-surface-container-lowest shrink-0 flex justify-end">
           <button 
             onClick={onClose}
             className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm tracking-tight hover:bg-primary-container hover:text-primary transition-all shadow-md shadow-primary/10 active:scale-95"
           >
             Get Started
           </button>
        </div>
      </div>
    </div>
  );
}