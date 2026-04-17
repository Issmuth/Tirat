'use client';
import { Loader } from '@/components/Loader';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Play, User, Briefcase, BookOpen, Clock, Users, Star, UserPlus, CheckCircle, AlertTriangle, Search, Info } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { OnboardingMessage } from '@/components/OnboardingMessage';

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
  const [showWarningModal, setShowWarningModal] = useState<boolean>(false);
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const { data: empData } = await supabase.from('employees').select('*').order('name');
      const { data: scenData } = await supabase.from('scenarios').select('*').order('created_at', { ascending: false });
      
      if (empData) setEmployees(empData);
      if (scenData) {
        const sortedScenarios = [...scenData].sort((a, b) => {
          const aIsAngry = (a.scenario_key || a.id) === 'angry-guest';
          const bIsAngry = (b.scenario_key || b.id) === 'angry-guest';
          return aIsAngry === bIsAngry ? 0 : aIsAngry ? -1 : 1;
        });
        setScenarios(sortedScenarios);
      }
    }
    loadData();

      if (typeof window !== 'undefined') {
        const urlParams = new URL(window.location.href).searchParams;
        const scenarioParam = urlParams.get('scenario');
        if (scenarioParam) {
          setScenario(scenarioParam);
        }
      }
    }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee && !scenario) {
      showToast("Please select a trainee and a scenario to begin.");
      return;
    }
    if (!selectedEmployee) {
      showToast("Please select a staff member to evaluate.");
      return;
    }
    if (!scenario) {
      showToast("Please select a training scenario.");
      return;
    }

    setShowWarningModal(true);
  };

  const confirmStartSession = () => {
    const employee = employees.find(emp => emp.id === selectedEmployee);
    if (!employee) return;
    
    const selectedScenario = scenarios.find(s => (s.scenario_key || s.id) === scenario);
    const duration = selectedScenario?.duration || '10 Mins';

    const params = new URLSearchParams({
        id: employee.id,
        name: employee.name,
        role: employee.role,
        scenario: scenario,
        duration: duration
    });
    router.push(`/session/active?${params.toString()}`);
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(employeeSearchQuery.toLowerCase()) || 
    emp.role.toLowerCase().includes(employeeSearchQuery.toLowerCase())
  );

  return (
    <main className="ml-64 flex-1 p-12 bg-surface min-h-screen">
      <div className="max-w-4xl mx-auto w-full">
        <OnboardingMessage 
          pageKey="session_creation" 
          title="Interactive Scenario Roles" 
          message="Deploy realistic Voice and Vision-enabled AI scenarios. By selecting an employee and a scenario, our integrated Gemini 2.5 Flash agent will conduct a live roleplay interacting via voice while capturing facial cues." 
        />
        <div className="bg-surface-container-lowest p-10 rounded-2xl shadow-sm border border-outline-variant/15">
          <div className="mb-12 text-center max-w-lg mx-auto"> 
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-3 block">New Evaluation</span>
          <h1 className="font-headline text-4xl font-extrabold text-primary tracking-tight">Start AI Training Session</h1>
          <p className="mt-3 text-on-surface-variant text-sm">Select a staff member from your database and deploy an interactive testing scenario to grade their responses in real-time.</p>
        </div>

        <form onSubmit={handleStartSession} className="space-y-10">
          
          {/* Employee Selection */}
          <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2 shrink-0">
                <Users className="w-5 h-5 text-secondary" />
                Trainee Details
              </h2>
              {employees.length > 0 && (
                <div className="relative w-full md:max-w-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-on-surface-variant/50" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by name or role..."
                    value={employeeSearchQuery}
                    onChange={(e) => setEmployeeSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-surface border border-outline-variant/30 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              )}
            </div>

            {employees.length === 0 ? (
              <div className="text-center p-6 bg-surface-container rounded-lg border border-dashed border-outline-variant/50">
                <UserPlus className="w-8 h-8 text-outline mb-2 mx-auto" />
                <p className="text-sm font-medium text-on-surface-variant mb-2">No employees found in the database.</p>
                <p className="text-xs text-on-surface-variant/80">Add employees to the <code className="text-primary bg-primary/10 px-1 py-0.5 rounded">employees</code> table in Supabase to start evaluations.</p>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="text-center p-6 bg-surface-container rounded-lg border border-dashed border-outline-variant/30">
                <Search className="w-8 h-8 text-outline mb-2 mx-auto" />
                <p className="text-sm font-medium text-on-surface-variant mb-1">No matches found</p>
                <p className="text-xs text-on-surface-variant/80">Try adjusting your search query.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
                {filteredEmployees.map(emp => (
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
            {scenarios.map((s) => {
              const isRecommended = (s.scenario_key || s.id) === 'angry-guest';
              return (
              <div
                key={s.id}
                onClick={() => setScenario(s.scenario_key || s.id)}
                className={`p-6 rounded-xl cursor-pointer transition-all border-2 text-left relative overflow-hidden ${scenario === (s.scenario_key || s.id) ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' : isRecommended ? 'border-primary/50 bg-primary/[0.02] shadow-sm hover:border-primary' : 'border-outline-variant/20 hover:border-primary/50 hover:bg-surface-container-low'}`}
              >
                {scenario === (s.scenario_key || s.id) && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary transform translate-x-8 -translate-y-8 rotate-45 flex items-end justify-center pb-2">
                    <CheckCircle className="w-4 h-4 text-white -rotate-45" />
                  </div>
                )}

                <div className="flex flex-col gap-2 mb-3">
                  <div className="flex justify-between w-full items-start">
                    <h3 className={`font-headline font-bold text-lg ${scenario === (s.scenario_key || s.id) ? 'text-primary' : 'text-on-surface'}`}>{s.title}</h3>
                    {isRecommended && (
                      <span className="bg-primary text-secondary-container px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider flex items-center gap-1 shrink-0 animate-pulse shadow-sm">
                        <Star className="w-3 h-3 fill-secondary-container text-secondary-container" />
                        Recommended
                      </span>
                    )}
                  </div>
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
            )})}
          </div>
          </div>

          <div className="pt-6 border-t border-outline-variant/15 flex justify-end">
            <button
              type="submit"
              disabled={employees.length === 0}
              className="w-full md:w-auto px-12 bg-primary text-on-primary py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-primary-container transition-all active:scale-[0.98] shadow-lg shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 text-secondary fill-secondary" />
              <span>Launch Session</span>
            </button>
          </div>
        </form>
        </div>

      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-inverse-surface text-inverse-on-surface px-6 py-3 rounded-full shadow-lg flex items-center gap-3 border border-outline-variant/20">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-error/20 text-error">
              <Info className="w-4 h-4" />
            </span>
            <p className="text-sm font-medium">{toastMessage}</p>
          </div>
        </div>
      )}

      {showWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl shadow-xl p-8 animate-in zoom-in-95 duration-200 border border-outline-variant/30 flex flex-col gap-6">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-error" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-on-surface mb-2 font-headline">Credit Usage Warning</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Our AI voice agent operates on predefined credit limits. Please use test sessions sparingly.
                </p>
                <p className="text-sm text-on-surface-variant leading-relaxed mt-3 pt-3 border-t border-outline-variant/30">
                  If the agent suddenly stops responding or is not functioning as expected, you may have reached your account limit. In this case, please <strong className="text-on-surface">contact your group representative</strong> to replenish the credits.
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-4 w-full">
              <button
                type="button"
                onClick={() => setShowWarningModal(false)}
                className="flex-1 px-5 py-3 rounded-xl text-sm font-semibold border border-outline-variant/50 text-on-surface hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmStartSession}
                className="flex-[2] px-5 py-3 rounded-xl text-sm font-semibold bg-primary text-on-primary hover:bg-primary/90 transition-colors shadow-sm"
              >
                I Understand, Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
