'use client';
import { Loader } from '@/components/Loader';

import { supabase } from '@/lib/supabase';
import { UserPlus, Star, Briefcase, Activity, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OnboardingMessage } from '@/components/OnboardingMessage';

export default function StaffPage() {
  const [staffData, setStaffData] = useState<any[]>([]);     
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      const { data: employees, error: empError } = await supabase.from('employees').select('*').order('name');
      const { data: evaluations, error: evalError } = await supabase.from('evaluations').select('*');

      if (empError) console.error("Error fetching employees:", empError);
      if (evalError) console.error("Error fetching evaluations:", evalError);

      // Aggregate evaluations per staff member
      const aggregatedData = (employees || []).map(emp => {
        // Note: evaluate endpoint currently saves using employee_name
        const empEvals = (evaluations || []).filter(e => e.employee_name === emp.name && e.evaluation_data);
        const sessionCount = empEvals.length;
        
        // Safety check that grade actually exists on evaluations
        const validGrades = empEvals.filter(e => typeof e.grade === 'number');
        const avgGrade = validGrades.length > 0 
          ? validGrades.reduce((acc, curr) => acc + curr.grade, 0) / validGrades.length 
          : 0;
        
        // soft skills averages
        let totalListening = 0;
        let totalTone = 0;
        let totalProblem = 0;
        let validSoftSkillsCount = 0;
        
        empEvals.forEach(e => {
            const ss = e.evaluation_data?.soft_skills;
            if(ss) {
                totalListening += ss.active_listening || 0;
                totalTone += ss.tone_matching || 0;
                totalProblem += ss.problem_resolution || 0;
                validSoftSkillsCount++;
            }
        });

        const softSkillsAvg = validSoftSkillsCount > 0 ? {
            listening: (totalListening / validSoftSkillsCount).toFixed(1),
            tone: (totalTone / validSoftSkillsCount).toFixed(1),
            problem: (totalProblem / validSoftSkillsCount).toFixed(1)
        } : { listening: "0.0", tone: "0.0", problem: "0.0" };

        return {
            ...emp,
            sessionCount,
            avgGrade: avgGrade.toFixed(1),
            softSkillsAvg
        };
      });

      setStaffData(aggregatedData);
      setIsLoading(false);
    }

    loadData();
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffRole.trim()) return;
    
    setIsSubmitting(true);
    const { data: newEmployee, error } = await supabase
      .from('employees')
      .insert([{ name: newStaffName.trim(), role: newStaffRole.trim() }])
      .select()
      .single();
      
    if (error) {
      console.error("Error creating employee:", error);
      alert("Failed to add staff member.");
    } else if (newEmployee) {
      const newStaffWithStats = {
        ...newEmployee,
        sessionCount: 0,
        avgGrade: "0.0",
        softSkillsAvg: { listening: "0.0", tone: "0.0", problem: "0.0" }
      };
      setStaffData(prev => [...prev, newStaffWithStats].sort((a, b) => a.name.localeCompare(b.name)));
      setIsModalOpen(false);
      setNewStaffName('');
      setNewStaffRole('');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="ml-64 pt-24 p-8 min-h-screen bg-surface">
      <div className="max-w-6xl mx-auto">
        <OnboardingMessage 
          pageKey="staff" 
          title="Staff Roster & Performance Profiles" 
          message="Track every deployed session for individual staff mechanics. Monitor skill growth (Tone, Resolution, Listening) and easily add new trainees to your management dashboard." 
        />
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-headline font-extrabold text-primary mb-2">Staff Directory</h1>
            <p className="text-on-surface-variant">Manage your team and review their aggregated analytical performance.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-secondary-container px-6 py-3 rounded-xl font-label font-bold text-sm tracking-wide hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Add Staff Member
          </button>
        </div>

        {isLoading ? (
          <Loader message="Loading Staff Directory" />
        ) : (!staffData || staffData.length === 0) ? (
          <div className="text-center p-12 bg-surface-container-lowest rounded-2xl border-2 border-dashed border-outline-variant/30 flex flex-col items-center">
            <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mb-6">
                <UserPlus className="w-8 h-8 text-outline" />
            </div>
            <h3 className="text-lg font-headline font-bold text-on-surface mb-2">No Staff Members Yet</h3>
            <p className="text-on-surface-variant max-w-md mx-auto text-sm">Start by adding employees to your workspace to track their training progress and analytical evaluations.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {staffData.map(staff => (
              <Link href={`/staff/${staff.id}`} key={staff.id} className="block group">
                 <div className="bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant/30 hover:border-primary/40 transition-all duration-300 rounded-2xl p-6 h-full flex flex-col hover:shadow-xl hover:shadow-primary/5 relative overflow-hidden">
                   {/* Background accent */}
                   <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-secondary opacity-80" />
                   
                   <div className="flex justify-between items-start mb-6 mt-2">
                     <div className="flex items-center gap-4">
                       <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300 font-headline font-bold text-xl shadow-sm">
                         {staff.name.charAt(0)}
                       </div>
                       <div>
                         <h2 className="font-headline font-bold text-lg text-primary">{staff.name}</h2>
                         <p className="text-on-surface-variant text-sm flex items-center gap-1.5 mt-0.5 font-medium">
                           <Briefcase className="w-3.5 h-3.5 text-secondary" />
                           {staff.role}
                         </p>
                       </div>
                     </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-surface-container-low border border-outline-variant/20 p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-2 text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2">
                          <Activity className="w-3.5 h-3.5 text-secondary" />
                          <span>Sessions</span>
                        </div>
                        <p className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">{staff.sessionCount}</p>
                      </div>
                      <div className="bg-surface-container-low border border-outline-variant/20 p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-2 text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2">
                          <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                          <span>Avg Grade</span>
                        </div>
                        <p className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">
                            {staff.avgGrade}<span className="text-sm font-semibold text-on-surface-variant ml-0.5">/100</span>
                        </p>
                      </div>
                   </div>

                   <div className="mt-auto space-y-3.5 border-t border-outline-variant/30 pt-5">
                      <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 flex items-center gap-2">
                        Skill Breakdown (Avg)
                      </p>
                      <div className="flex justify-between items-center text-sm">
                         <span className="text-on-surface-variant font-medium text-xs">Active Listening</span>
                         <div className="flex items-center gap-3">
                           <div className="w-24 bg-surface-container rounded-full h-1.5 overflow-hidden">
                             <div className="bg-secondary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(Number(staff.softSkillsAvg.listening) / 10) * 100}%` }}></div>
                           </div>
                           <span className="font-bold text-primary tabular-nums w-8 text-right text-xs bg-primary/10 py-0.5 px-2 rounded-md">{staff.softSkillsAvg.listening}</span>
                         </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                         <span className="text-on-surface-variant font-medium text-xs">Tone Matching</span>
                         <div className="flex items-center gap-3">
                           <div className="w-24 bg-surface-container rounded-full h-1.5 overflow-hidden">
                             <div className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(Number(staff.softSkillsAvg.tone) / 10) * 100}%` }}></div>
                           </div>
                           <span className="font-bold text-primary tabular-nums w-8 text-right text-xs bg-primary/10 py-0.5 px-2 rounded-md">{staff.softSkillsAvg.tone}</span>
                         </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                         <span className="text-on-surface-variant font-medium text-xs">Problem Resolution</span>
                         <div className="flex items-center gap-3">
                           <div className="w-24 bg-surface-container rounded-full h-1.5 overflow-hidden">
                             <div className="bg-tertiary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(Number(staff.softSkillsAvg.problem) / 10) * 100}%` }}></div>
                           </div>
                           <span className="font-bold text-primary tabular-nums w-8 text-right text-xs bg-primary/10 py-0.5 px-2 rounded-md">{staff.softSkillsAvg.problem}</span>
                         </div>
                      </div>
                   </div>
                 </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/40 backdrop-blur-sm">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-2xl p-6 w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-2 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-headline font-bold text-primary mb-1">Add New Staff</h2>
            <p className="text-sm text-on-surface-variant mb-6">Enter the details of the new team member.</p>

            <form onSubmit={handleAddStaff} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-label font-bold text-on-surface uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                  className="w-full bg-surface-container px-4 py-3 rounded-xl border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-on-surface placeholder:text-outline outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm font-label font-bold text-on-surface uppercase tracking-wider">
                  Role / Position
                </label>
                <input
                  id="role"
                  type="text"
                  required
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value)}
                  placeholder="e.g. Customer Support rep"
                  className="w-full bg-surface-container px-4 py-3 rounded-xl border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-on-surface placeholder:text-outline outline-none transition-all"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-label font-bold text-sm tracking-wide text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newStaffName.trim() || !newStaffRole.trim()}
                  className="bg-primary text-secondary-container px-6 py-2.5 rounded-xl font-label font-bold text-sm tracking-wide hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-secondary-container border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "Create Staff"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}