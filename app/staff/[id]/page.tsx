'use client';
import { Loader } from '@/components/Loader';
import { supabase } from '@/lib/supabase';
import { useEffect, useState, use } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, User, Briefcase, Calendar, Star, FileText, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { EvaluationReport } from '@/components/EvaluationReport';

export default function StaffDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const employeeId = unwrappedParams.id;
  const searchParams = useSearchParams();
  const sessionQueryId = searchParams.get('session');

  const [staff, setStaff] = useState<any>(null);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvaluation, setSelectedEvaluation] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    async function loadData() {
      let id = employeeId;
      try { id = decodeURIComponent(id); } catch(e){}
      let name = id;
      
      const { data: empData, error: empError } = await supabase
        .from('employees')
        .select('*')
        .or(`id.eq.${id},name.eq.${name}`)
        .single();
      
      if (empData) {
        setStaff(empData);
        name = empData.name;
      }

      const { data: evals, error: evalError } = await supabase
        .from('evaluations')
        .select('*')
        .eq('employee_name', name)
        .order('created_at', { ascending: false });

      if (evals && evals.length > 0) {
        setEvaluations(evals);
        if (sessionQueryId) {
          const target = evals.find(e => e.id === sessionQueryId);
          if (target) {
             setSelectedEvaluation(target);
          } else {
             setSelectedEvaluation(evals[0]); 
          }
        } else {
          setSelectedEvaluation(evals[0]);
        }
      }
      setLoading(false);
    }
    loadData();
  }, [employeeId, sessionQueryId]);

  if (loading) {
    return <Loader message="Loading Staff Profile" fullScreen={true} />;
  }

  if (!staff && evaluations.length === 0) {
     return <div className="ml-64 flex-1 p-12 min-h-screen bg-surface text-center">Staff member not found.</div>;
  }

  const rawAggregate = evaluations.reduce((acc, curr) => acc + (curr.evaluation_data?.grade || 0), 0);
  const averageGrade = evaluations.length ? Math.round(rawAggregate / evaluations.length) : 0;

  const filteredEvaluations = evaluations.filter(e => {
      if (dateFilter === 'all') return true;
      if (!e.created_at) return true;
      
      const eDate = new Date(e.created_at);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - eDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (dateFilter === 'today') return diffDays <= 1;
      if (dateFilter === 'week') return diffDays <= 7;
      if (dateFilter === 'month') return diffDays <= 30;
      return true;
  });

  return (
    <div className="ml-64 min-h-screen bg-surface flex flex-col">
      <div className="px-12 py-8 border-b border-outline-variant/15 flex flex-col gap-6 bg-surface-container-lowest">
        <Link href="/staff" className="text-secondary hover:text-primary transition-colors w-fit flex items-center gap-2 text-sm font-bold">
           <ArrowLeft className="w-4 h-4" /> Back to Directory
        </Link>
        <div className="flex-1 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-headline font-extrabold text-primary">{staff?.name || decodeURIComponent(employeeId)}</h1>
              <p className="text-secondary uppercase tracking-widest font-bold text-sm mt-2 flex items-center gap-2"><Briefcase className="w-4 h-4" /> {staff?.role || 'Unknown Role'}</p>
            </div>
            <div className="flex gap-12">
               <div className="text-right">
                  <p className="text-on-surface-variant uppercase text-[10px] tracking-widest font-bold mb-1">Total Sessions</p>
                  <p className="text-4xl font-headline font-extrabold text-primary">{evaluations.length}</p>
               </div>
               <div className="text-right">
                  <p className="text-on-surface-variant uppercase text-[10px] tracking-widest font-bold mb-1">Avg Score</p>
                  <p className="text-4xl font-headline font-extrabold text-primary">{averageGrade}%</p>
               </div>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-12 bg-surface min-w-0">
         <div className="mb-8 max-w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-headline font-bold text-xl text-primary flex items-center gap-2"><FileText className="w-5 h-5 text-secondary" /> Past Enactments</h3>
              <select 
                 value={dateFilter} 
                 onChange={(e) => setDateFilter(e.target.value)}
                 className="bg-surface text-secondary font-bold text-sm border-outline-variant/30 border rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
              >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
              </select>
            </div>
            
            {filteredEvaluations.length === 0 ? (
               <p className="text-sm text-on-surface-variant">No sessions recorded yet.</p>
            ) : (
               <div className="flex overflow-x-auto gap-4 pb-4 snap-x pr-8">
               {filteredEvaluations.map(e => {
                   const isActive = selectedEvaluation?.id === e.id;
                   return (
                      <div
                         key={e.id}
                         onClick={() => setSelectedEvaluation(e)}
                         className={`shrink-0 snap-start w-72 cursor-pointer border p-5 rounded-xl transition-all ${
                            isActive
                               ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                               : "border-outline-variant/30 bg-surface hover:border-primary/50"
                         }`}
                      >
                        <div className="flex justify-between items-start mb-4"> 
                          <h4 className={`font-bold font-headline ${isActive ? 'text-primary' : 'text-on-surface'}`}>{e.scenario_id}</h4>
                          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded ${isActive ? 'bg-primary text-on-primary' : 'bg-surface-variant text-on-surface-variant'}`}>{e.evaluation_data?.grade || 0}%</span>    
                        </div>
                        <p className="text-xs text-on-surface-variant line-clamp-2">{e.evaluation_data?.verdict || "No additional context."}</p>
                      </div>
                   );
               })}
               </div>
            )}
         </div>
         
         <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-xl overflow-hidden relative">
            {selectedEvaluation ? (
                <EvaluationReport 
                  evaluation={selectedEvaluation.evaluation_data} 
                  employeeName={selectedEvaluation.employee_name} 
                  employeeRole={selectedEvaluation.employee_role}
                  conversationId={selectedEvaluation.conversation_id}
                  transcripts={selectedEvaluation.transcript}
                />
            ) : (
                <div className="p-24 text-center text-on-surface-variant">Select a session above to view its detailed report.</div>
            )}
         </div>
      </div>
    </div>
  );
}
