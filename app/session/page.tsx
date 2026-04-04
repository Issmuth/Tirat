'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Play, User, Briefcase, BookOpen, Clock, Users, Star, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';

// Types
type Employee = {
  id: string;
  name: string;
  role: string;
};

type Scenario = {
  id: string;
  scenario_key: string;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
};

export default function CreateSession() {
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [scenario, setScenario] = useState<string>('');      

  useEffect(() => {
    async function loadData() {
      const { data: empData } = await supabase.from('employees').select('*').order('name');
      const { data: scenData } = await supabase.from('scenarios').select('*').order('created_at', { ascending: false });
      
      if (empData) setEmployees(empData);
      if (scenData) setScenarios(scenData);
    }
    loadData();
  }, []);

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenario) {
      alert("Please select a scenario.");
      return;
    }
    if (!selectedEmployee) {
      alert("Please select a staff member to evaluate.");
      return;
    }

    const employee = employees.find(emp => emp.id === selectedEmployee);
    if (!employee) return;

    const params = new URLSearchParams({
      name: employee.name,
      role: employee.role,
      scenario: scenario
    });
    router.push(`/session/active?${params.toString()}`);
  };

  return (
    <main className="ml-64 flex-1 p-12 bg-surface min-h-screen">
      <div className="max-w-4xl mx-auto w-full bg-surface-container-lowest p-10 rounded-2xl shadow-sm border border-outline-variant/15">
        <div className="mb-12 text-center max-w-lg mx-auto">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-3 block">New Evaluation</span>
          <h1 className="font-headline text-4xl font-extrabold text-primary tracking-tight">Start AI Training Session</h1>
          <p className="mt-3 text-on-surface-variant text-sm">Select a staff member from your database and deploy an interactive testing scenario to grade their responses in real-time.</p>
        </div>

        <form onSubmit={handleStartSession} className="space-y-10">
          
          {/* Employee Selection */}
          <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/30">
            <h2 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary" />
              Trainee Details
            </h2>
            {employees.length === 0 ? (
              <div className="text-center p-6 bg-surface-container rounded-lg border border-dashed border-outline-variant/50">
                <UserPlus className="w-8 h-8 text-outline mb-2 mx-auto" />
                <p className="text-sm font-medium text-on-surface-variant mb-2">No employees found in the database.</p>
                <p className="text-xs text-on-surface-variant/80">Add employees to the <code className="text-primary bg-primary/10 px-1 py-0.5 rounded">employees</code> table in Supabase to start evaluations.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
                {employees.map(emp => (
                  <div
                    key={emp.id}
                    onClick={() => setSelectedEmployee(emp.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all border text-left flex items-center justify-between group ${selectedEmployee === emp.id ? 'border-primary bg-primary/10 shadow-sm' : 'border-outline-variant/30 hover:border-primary/50 hover:bg-surface-container-lowest bg-surface-container-lowest'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${selectedEmployee === emp.id ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant group-hover:bg-primary/20 group-hover:text-primary'}`}>
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className={`font-headline font-semibold text-sm ${selectedEmployee === emp.id ? 'text-primary' : 'text-on-surface'}`}>{emp.name}</p>
                        <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3 h-3 text-secondary" />
                          {emp.role}
                        </p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${selectedEmployee === emp.id ? 'border-primary bg-primary text-white' : 'border-outline-variant/50 group-hover:border-primary/50 text-transparent'}`}>
                       <Star className="w-3 h-3" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scenario Grid Selection */}
          <div>
            <h2 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-secondary" />
              Select Scenario Module
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenarios.map((s) => (
              <div 
                key={s.id} 
                onClick={() => setScenario(s.scenario_key || s.id)}
                className={`p-6 rounded-xl cursor-pointer transition-all border-2 text-left relative overflow-hidden ${scenario === (s.scenario_key || s.id) ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant/20 hover:border-primary/50 hover:bg-surface-container-low'}`}
              >
                {scenario === (s.scenario_key || s.id) && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary transform translate-x-8 -translate-y-8 rotate-45 flex items-end justify-center pb-2">
                    <Star className="w-4 h-4 text-white -rotate-45" />
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-3">
                  <h3 className={`font-headline font-bold text-lg ${scenario === (s.scenario_key || s.id) ? 'text-primary' : 'text-on-surface'}`}>{s.title}</h3>
                </div>
                
                <p className="text-sm text-on-surface-variant leading-relaxed min-h-[40px] mb-6">
                  {s.description}
                </p>
                
                <div className="flex items-center gap-6 mt-auto border-t border-outline-variant/20 pt-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-secondary" />
                    <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">{s.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-1 rounded-sm uppercase tracking-widest font-bold ${s.difficulty === 'Hard' ? 'bg-error/10 text-error' : s.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-600' : 'bg-secondary/10 text-secondary'}`}>
                      {s.difficulty}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>

          <div className="pt-6 border-t border-outline-variant/15 flex justify-end">
            <button
              type="submit"
              disabled={employees.length === 0 || !scenario}
              className="w-full md:w-auto px-12 bg-primary text-on-primary py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-primary-container transition-all active:scale-[0.98] shadow-lg shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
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
