'use client';
import { Loader } from '@/components/Loader';

import { Rocket, BarChart, Star, Eye, Lightbulb } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { OnboardingMessage } from '@/components/OnboardingMessage';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalSessions: 0,
    avgGrade: 0,
    avgSOP: 0,
    avgListening: 0,
    avgTone: 0,
    avgProblem: 0,
    overallProficiency: 0,
    topPerformer: { name: '-', score: 0 },
    lowestSkill: { name: 'None', score: 0 },
  });
  
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const { data: employees } = await supabase.from('employees').select('id, name');
      const { data: evaluations } = await supabase.from('evaluations').select('*').order('created_at', { ascending: false });

      if (employees && evaluations) {
        let totalSOP = 0;
        let totalListening = 0;
        let totalTone = 0;
        let totalProblem = 0;
        let totalGrade = 0;
        let validEvals = 0;

        const staffScores: Record<string, { total: number, count: number }> = {};

        evaluations.forEach(e => {
          if (e.evaluation_data) {
            validEvals++;
            totalGrade += e.grade || 0;
            totalSOP += e.evaluation_data.sop?.score_percentage || 0;
            totalListening += e.evaluation_data.soft_skills?.active_listening || 0;
            totalTone += e.evaluation_data.soft_skills?.tone_matching || 0;
            totalProblem += e.evaluation_data.soft_skills?.problem_resolution || 0;

            const name = e.employee_name;
            if (!staffScores[name]) staffScores[name] = { total: 0, count: 0 };
            staffScores[name].total += e.grade || 0;
            staffScores[name].count++;
          }
        });

        let topPerformerName = '-';
        let topPerformerScore = 0;
        Object.entries(staffScores).forEach(([name, data]) => {
          const avg = data.total / data.count;
          if (avg > topPerformerScore) {
            topPerformerScore = avg;
            topPerformerName = name;
          }
        });

        const avgGrade = validEvals ? (totalGrade / validEvals) : 0;
        const avgSOP = validEvals ? (totalSOP / validEvals) : 0;
        const avgListening = validEvals ? (totalListening / validEvals) : 0;
        const avgTone = validEvals ? (totalTone / validEvals) : 0;
        const avgProblem = validEvals ? (totalProblem / validEvals) : 0;

        const skillsObj = [
          { name: 'Active Listening', score: avgListening * 10 },
          { name: 'Tone Matching', score: avgTone * 10 },
          { name: 'Problem Resolution', score: avgProblem * 10 },
          { name: 'SOP Adherence', score: avgSOP }
        ];
        
        const lowestSkill = skillsObj.reduce((prev, curr) => curr.score < prev.score ? curr : prev, skillsObj[0]);

        setStats({
          totalEmployees: employees.length,
          totalSessions: evaluations.length,
          avgGrade,
          avgSOP,
          avgListening,
          avgTone,
          avgProblem,
          overallProficiency: avgGrade,
          topPerformer: { name: topPerformerName, score: topPerformerScore },
          lowestSkill
        });

        setRecentSessions(evaluations.slice(0, 5));
      }
      setIsLoading(false);
    }
    
    loadDashboard();
  }, []);

  const getRecommendedScenario = (skillName: string) => {
    switch(skillName) {
      case 'Active Listening': return { title: 'Angry Guest', id: 'angry-guest' };
      case 'Tone Matching': return { title: 'Executive Suite Check-in', id: 'executive-suite-check-in' };
      case 'Problem Resolution': return { title: 'Overbooked Protocol', id: 'overbooked-hotel' };
      case 'SOP Adherence': return { title: 'Late Checkout Request', id: 'late-request' };
      default: return { title: 'General Training', id: 'general' };
    }
  };

  const recommendedScenario = getRecommendedScenario(stats.lowestSkill.name);

  if (isLoading) {
    return (
      <Loader message="Loading Dashboard" fullScreen={true} />
    );
  }

  return (
    <main className="ml-64 flex-1 p-12 bg-surface min-h-screen pb-24">
      <OnboardingMessage 
        pageKey="dashboard" 
        title="Welcome to your Dashboard" 
        message="Here you can monitor your entire team's progression. It aggregates real-time evaluation metrics from AI simulations to pinpoint skill gaps and identify top-performing employees instantly." 
      />
      <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-12">
        <div className="max-w-2xl">
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-3 block">Welcome, Director</span>
          <h1 className="font-headline text-5xl font-extrabold text-primary tracking-tight leading-tight">Team Excellence Overview</h1>
          <p className="mt-4 text-on-surface-variant text-lg leading-relaxed">Monitor real-time training progress and deployment across your department. Evaluating performance of {stats.totalEmployees} active staff.</p>
        </div>
        <div className="shrink-0 pb-2">
          <Link href="/session">
            <button className="bg-primary text-on-primary px-8 py-5 rounded-xl font-semibold shadow-lg shadow-primary/10 flex items-center gap-3 hover:bg-primary-container hover:text-primary transition-all active:scale-95 group">
              <Rocket className="w-5 h-5 text-secondary group-hover:text-primary" />
              <span>Start Scenarios</span>
            </button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest p-8 rounded-xl relative overflow-hidden group border border-outline-variant/30">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
          </div>
          <div className="relative z-10">
            <h2 className="font-headline text-xl font-bold text-primary mb-8">Aggregate Team Performance</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline mb-1">SOP Adherence</span>
                <span className="text-3xl font-headline font-extrabold text-primary">{stats.avgSOP.toFixed(1)}<span className="text-sm font-normal">%</span></span>
                <div className="w-full h-1 bg-outline-variant/30 rounded-full mt-2 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full transition-all duration-1000" style={{ width: `${stats.avgSOP}%` }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline mb-1">Active Listening</span>
                <span className="text-3xl font-headline font-extrabold text-primary">{stats.avgListening.toFixed(1)}<span className="text-sm font-normal">/10</span></span>
                <div className="w-full h-1 bg-outline-variant/30 rounded-full mt-2 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full transition-all duration-1000" style={{ width: `${(stats.avgListening / 10) * 100}%` }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline mb-1">Tone Matching</span>
                <span className="text-3xl font-headline font-extrabold text-primary">{stats.avgTone.toFixed(1)}<span className="text-sm font-normal">/10</span></span>
                <div className="w-full h-1 bg-outline-variant/30 rounded-full mt-2 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full transition-all duration-1000" style={{ width: `${(stats.avgTone / 10) * 100}%` }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-[10px] uppercase tracking-wider text-outline mb-1">Resolution</span>
                <span className="text-3xl font-headline font-extrabold text-primary">{stats.avgProblem.toFixed(1)}<span className="text-sm font-normal">/10</span></span>
                <div className="w-full h-1 bg-outline-variant/30 rounded-full mt-2 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${stats.avgProblem < 6 ? 'bg-error' : 'bg-secondary'}`} style={{ width: `${(stats.avgProblem / 10) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 bg-primary text-on-primary p-8 rounded-xl flex flex-col justify-between shadow-lg shadow-primary/5">
          <div>
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-headline text-xl font-bold">Overall Average Grade</h2>
              <Star className="w-8 h-8 text-secondary fill-secondary" />
            </div>
            <div className="text-6xl font-headline font-extrabold tracking-tighter">{stats.overallProficiency.toFixed(1)} <span className="text-xl font-normal text-on-primary-container tracking-normal">%</span></div>
            <p className="text-xs mt-3 text-on-primary-container">Aggregated from {stats.totalSessions} total scenario runs.</p>
          </div>
          <div className="mt-8 pt-8 border-t border-primary-container">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-on-primary-container">Monthly Target</span>
              <span className="font-bold text-secondary">85% Target</span>
            </div>
            <div className="w-full h-1.5 bg-primary-container rounded-full overflow-hidden">
              <div className="bg-secondary h-full rounded-full transition-all duration-1000" style={{ width: `${stats.overallProficiency}%` }}></div>
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-8 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-headline text-xl font-bold text-primary">Recent Session Activity</h2>
            <Link href="/report">
                <button className="text-secondary font-semibold text-sm hover:underline">Full Activity Log</button>
            </Link>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low border-b border-outline-variant/15">
                <tr>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline font-bold">Candidate</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline font-bold">Scenario</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline font-bold text-center">Score</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline font-bold">Time</th>
                  <th className="px-6 py-4 font-label text-[10px] uppercase tracking-wider text-outline font-bold text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {recentSessions.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-on-surface-variant">No sessions recorded yet.</td></tr>
                ) : (
                    recentSessions.map(session => (
                    <tr key={session.id} className="hover:bg-surface-container-low transition-colors group">
                        <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase">
                                {session.employee_name?.substring(0, 2)}
                            </div>
                            <span className="font-semibold text-sm text-primary">{session.employee_name}</span>
                        </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-on-surface-variant font-medium">{session.scenario_id?.replace('-', ' ')?.toUpperCase() || "General"}</td>
                        <td className="px-6 py-4 text-center">
                            <span className={`px-2.5 py-1 rounded-md font-bold text-xs ${session.grade >= 80 ? 'bg-green-50 text-green-700' : session.grade >= 60 ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700'}`}>
                                {session.grade}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-[11px] text-outline font-bold uppercase tracking-tighter">
                            {formatDistanceToNow(new Date(session.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-6 py-4 text-right">
                        <Link href={`/report?id=${session.id}`}>
                            <button className="text-outline-variant group-hover:text-primary transition-colors p-2 hover:bg-surface-container rounded-lg">
                                <Eye className="w-4 h-4" />
                            </button>
                        </Link>
                        </td>
                    </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 space-y-6">
          <div className="bg-surface-container-lowest border border-outline-variant/30 p-8 rounded-xl h-full space-y-8 shadow-sm">
            <div>
              <h2 className="font-headline text-lg font-bold text-primary mb-6">Staff Insights</h2>
              <div className="space-y-4">
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/10">
                  <p className="font-label text-[10px] uppercase tracking-wider text-green-600 font-bold mb-3 flex items-center gap-2">
                    <Star className="w-3 h-3" /> Top Performer
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm uppercase">
                        {stats.topPerformer.name !== '-' ? stats.topPerformer.name.substring(0,2) : '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">{stats.topPerformer.name}</p>
                      <p className="text-xs text-on-surface-variant font-medium mt-0.5">{stats.topPerformer.score.toFixed(1)} Avg Score</p>
                    </div>
                  </div>
                </div>
                <div className="bg-surface-container-low p-4 rounded-xl border-l-4 border-error shadow-sm">
                  <p className="font-label text-[10px] uppercase tracking-wider text-error font-bold mb-2">Area for Attention</p>
                  <p className="text-sm font-bold text-primary">{stats.lowestSkill.name}</p>
                  <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                    Team average is at <span className="font-bold text-error">{stats.lowestSkill.score.toFixed(1)}</span>. Consider directing staff to specific micro-courses targeting this skill.
                  </p>
                </div>
              </div>
            </div>
            {stats.lowestSkill.name !== 'None' && (
                <div className="bg-primary/5 border border-primary/20 p-5 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      <span className="font-headline font-bold text-sm text-primary">Managerial Prompt</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed font-medium mb-4">
                      Since the lowest team proficiency is in <strong className="text-primary">{stats.lowestSkill.name}</strong>, assigning the <strong className="text-primary">{recommendedScenario.title}</strong> scenario to the bottom quartile could improve overall metrics by 12% directly.
                  </p>
                  <Link href={`/session?scenario=${recommendedScenario.id}`}>
                    <button className="w-full bg-primary text-on-primary py-2.5 rounded-lg font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary-container hover:text-primary transition-colors flex items-center justify-center gap-2">
                      <Rocket className="w-4 h-4" /> Deploy "{recommendedScenario.id}" Scenario
                    </button>
                  </Link>
                </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
