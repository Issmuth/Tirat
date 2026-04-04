'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Play, User, Briefcase, BookOpen } from 'lucide-react';

export default function CreateSession() {
  const router = useRouter();
  const [employeeName, setEmployeeName] = useState('');
  const [employeeRole, setEmployeeRole] = useState('');
  const [scenario, setScenario] = useState('');

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      name: employeeName,
      role: employeeRole,
      scenario: scenario
    });
    router.push(`/session/active?${params.toString()}`);
  };

  return (
    <main className="ml-64 flex-1 p-12 bg-surface min-h-screen flex items-center justify-center">
      <div className="max-w-2xl w-full bg-surface-container-lowest p-10 rounded-2xl shadow-sm border border-outline-variant/15">
        <div className="mb-8 text-center">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-3 block">New Evaluation</span>
          <h1 className="font-headline text-3xl font-extrabold text-primary tracking-tight">Start Training Session</h1>
          <p className="mt-2 text-on-surface-variant text-sm">Enter the trainee details and select a scenario to begin the AI-driven evaluation.</p>
        </div>

        <form onSubmit={handleStartSession} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="employeeName" className="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Trainee Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-outline" />
                </div>
                <input
                  type="text"
                  id="employeeName"
                  required
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="e.g. Julian Rossi"
                />
              </div>
            </div>

            <div>
              <label htmlFor="employeeRole" className="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Role / Position</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Briefcase className="h-5 w-5 text-outline" />
                </div>
                <input
                  type="text"
                  id="employeeRole"
                  required
                  value={employeeRole}
                  onChange={(e) => setEmployeeRole(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="e.g. Front Desk Senior"
                />
              </div>
            </div>

            <div>
              <label htmlFor="scenario" className="block text-xs font-bold text-primary uppercase tracking-wider mb-2">Training Scenario</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <BookOpen className="h-5 w-5 text-outline" />
                </div>
                <select
                  id="scenario"
                  required
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all appearance-none"
                >
                  <option value="" disabled>Select a scenario...</option>
                  <option value="late-checkin">Late Night Check-in Conflict</option>
                  <option value="spa-upsell">Upselling a Spa Package</option>
                  <option value="concierge-greeting">The Art of Concierge Greeting</option>
                  <option value="angry-guest">Angry Guest - Room Not Ready</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-outline-variant/15">
            <button
              type="submit"
              className="w-full bg-primary text-on-primary py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-container transition-all active:scale-[0.98] shadow-lg shadow-primary/10"
            >
              <Play className="w-5 h-5 text-secondary fill-secondary" />
              <span>Launch Session</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
