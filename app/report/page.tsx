'use client';
import { Loader } from '@/components/Loader';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { BarChart, Users, TrendingUp, Target, Activity } from 'lucide-react';
import Link from 'next/link';

export default function AnalyticsDashboard() {
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
     async function load() {
       const { data: evals } = await supabase.from('evaluations').select('*');
       const { data: emps } = await supabase.from('employees').select('id, name, role');
       if (evals) setEvaluations(evals);
       if (emps) setStaff(emps);
       setLoading(false);
     }
     load();
  }, []);

  if (loading) {
     return <Loader message="Loading Analytics" fullScreen={true} />;
  }

  const sortedEvals = [...evaluations].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const recentEvals = sortedEvals.slice(0, 5);

  const aggregateScore = evaluations.length > 0 ? Math.round(evaluations.reduce((acc, curr) => acc + (curr.evaluation_data?.grade || 0), 0) / evaluations.length) : 0;
  
  // Calculate average SOP completion
  const aggregateSOP = evaluations.length > 0 ? Math.round(evaluations.reduce((acc, curr) => acc + (curr.evaluation_data?.sop?.score_percentage || 0), 0) / evaluations.length) : 0;

  return (
    <div className="ml-64 p-12 min-h-screen bg-surface">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
           <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary mb-2 block">Global Analytics</span>
           <h1 className="font-headline font-extrabold text-4xl text-primary tracking-tight">Session Reports & Intelligence</h1>
           <p className="mt-3 text-on-surface-variant max-w-2xl text-sm">Aggregated company-wide performance metrics evaluating SOP adherence, soft skills, and session frequency across all registered employees and scenarios.</p>
        </header>
        
        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                 <p className="font-bold text-on-surface-variant text-sm">Total Sessions</p>
                 <Activity className="w-5 h-5 text-secondary" />
               </div>
               <p className="text-4xl font-headline font-extrabold text-primary">{evaluations.length}</p>
            </div>
            
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                 <p className="font-bold text-on-surface-variant text-sm">Avg. Assessment Score</p>
                 <TrendingUp className="w-5 h-5 text-primary tracking-widest text-[10px] uppercase bg-primary/10 p-1 rounded-sm text-primary" />
               </div>
               <p className="text-4xl font-headline font-extrabold text-primary">{aggregateScore}%</p>
            </div>
            
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                 <p className="font-bold text-on-surface-variant text-sm">Avg. SOP Compliance</p>
                 <Target className="w-5 h-5 text-secondary" />
               </div>
               <p className="text-4xl font-headline font-extrabold text-primary">{aggregateSOP}%</p>
            </div>
            
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                 <p className="font-bold text-on-surface-variant text-sm">Active Staff</p>
                 <Users className="w-5 h-5 text-primary" />
               </div>
               <p className="text-4xl font-headline font-extrabold text-primary">{staff.length}</p>
            </div>
        </div>

        {/* Global Recent Sessions & Leaderboard? */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="bg-surface-container-low p-8 rounded-2xl border border-outline-variant/20 shadow-sm">
               <h3 className="font-headline font-bold text-xl text-primary mb-6 flex items-center gap-2"><BarChart className="w-5 h-5 text-secondary" /> Recent Deployments</h3>
               <div className="flex flex-col gap-4">
                  {recentEvals.map(evalu => {
                      const st = staff.find(s => s.name === evalu.employee_name);
                      return (
                         <Link key={evalu.id} href={`/staff/${st?.id || evalu.employee_name}?session=${evalu.id}`} className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 hover:border-primary/50 transition-colors flex justify-between items-center group">
                            <div>
                               <p className="font-bold text-on-surface group-hover:text-primary transition-colors text-sm">{evalu.employee_name}</p>
                               <p className="text-xs text-on-surface-variant">{evalu.scenario_id}</p>
                            </div>
                            <div className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-xs tracking-wide">{evalu.evaluation_data?.grade || 0}%</div>
                         </Link>
                      );
                  })}
                  {recentEvals.length === 0 && <p className="text-sm text-on-surface-variant text-center py-6">No sessions deployed yet.</p>}
               </div>
           </div>

           <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/20 shadow-sm content-between">
               <h3 className="font-headline font-bold text-xl text-primary mb-6 flex items-center gap-2"><Users className="w-5 h-5 text-secondary" /> Engagement Leaderboard</h3>
               <div className="flex flex-col gap-4">
                  {staff.slice(0, 5).sort((a,b) => {
                      const av = evaluations.filter(e => e.employee_name === a.name).length;
                      const bv = evaluations.filter(e => e.employee_name === b.name).length;
                      return bv - av;
                  }).map((st, i) => {
                      const count = evaluations.filter(e => e.employee_name === st.name).length;
                      return (
                         <div key={st.id} className="flex justify-between items-center p-3">
                             <div className="flex items-center gap-4">
                                <span className="font-bold text-secondary text-lg w-6">{i + 1}.</span>
                                <div>
                                   <p className="text-sm font-bold text-on-surface">{st.name}</p>
                                   <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">{st.role}</p>
                                </div>
                             </div>
                             <span className="text-sm font-bold bg-surface-container px-3 py-1 rounded-md text-on-surface-variant">{count} sessions</span>
                         </div>
                      );
                  })}
               </div>
           </div>
        </div>
      </div>
    </div>
  );
}
