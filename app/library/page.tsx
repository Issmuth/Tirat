'use client';
import { Loader } from '@/components/Loader';

import { SlidersHorizontal, Clock, ArrowRight, Play, Plus, Star } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Scenario = {
  id: string;
  scenario_key: string;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  created_at: string;
};

export default function Library() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('All Scenarios');

  const getCategoryMatch = (scenario: Scenario, targetFilter: string) => {
    if (targetFilter === 'All Scenarios') return true;
    const text = (`${scenario.title} ${scenario.description}`).toLowerCase();
    
    switch (targetFilter) {
      case 'SOP & Compliance':
        return /sop|compliance|policy|rule|procedure|standard|regulation|manual|safety|check-in|check-out/i.test(text);
      case 'Soft Skills':
        return /soft|communication|empathy|listen|apologize|greet|service|smile|welcome|friend|patient/i.test(text);
      case 'De-escalation':
        return /escalat|angry|upset|yell|frustrat|calm|conflict|difficult|guest|complain/i.test(text);
      case 'Revenue Optimization':
        return /revenue|upsell|upgrade|sale|loyalty|promot|pitch|offer/i.test(text);
      default:
        return true;
    }
  };

  const filteredScenarios = scenarios.filter(s => getCategoryMatch(s, filter));

  useEffect(() => {
    async function fetchScenarios() {
      const { data, error } = await supabase
        .from('scenarios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching scenarios:', error);
      } else if (data) {
        const sortedData = [...data].sort((a, b) => {
          const aIsAngry = (a.scenario_key || a.id) === 'angry-guest';
          const bIsAngry = (b.scenario_key || b.id) === 'angry-guest';
          return aIsAngry === bIsAngry ? 0 : aIsAngry ? -1 : 1;
        });
        setScenarios(sortedData);
      }

      setIsLoading(false);
    }

    fetchScenarios();
  }, []);

  return (
    <main className="flex-1 ml-64 bg-surface min-h-screen p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header & Search */}
        <header className="flex flex-col gap-8 mb-12">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-2 block">Curation Library</span>
              <h1 className="text-4xl font-extrabold text-primary font-headline tracking-tight">Scenario Library</h1>
            </div>
            <div className="flex gap-4">
              <Link href="/library/create">
                <button className="bg-primary text-white border border-primary/20 px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-primary/20 hover:scale-95 transition-transform">
                  <Plus className="w-4 h-4" />
                  Custom Scenario
                </button>
              </Link>
              <button className="bg-surface-container text-on-surface-variant px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-medium hover:bg-surface-container-high transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>
          {/* Category Pills */}
          <div className="flex flex-wrap gap-3">
            {['All Scenarios', 'SOP & Compliance', 'Soft Skills', 'De-escalation', 'Revenue Optimization'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-colors ${
                  filter === cat
                    ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {isLoading ? (
          <Loader message="Loading Scenarios" />
        ) : filteredScenarios.length === 0 ? (
          <div className="text-center p-12 bg-surface-container-lowest rounded-2xl border-2 border-dashed border-outline-variant/30 flex flex-col items-center">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-2">
              {scenarios.length === 0 ? 'No Scenarios Available' : 'No Scenarios Found'}
            </h3>
            <p className="text-on-surface-variant mb-6 text-sm max-w-sm">
              {scenarios.length === 0 
                ? 'Create a custom evaluation scenario to start training your staff.' 
                : 'No scenarios match the selected category filter.'}
            </p>
            <Link href="/library/create">
              <button className="bg-primary text-white border border-primary/20 px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-primary/20 hover:scale-95 transition-transform">
                <Plus className="w-4 h-4" />
                Custom Scenario
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredScenarios.map((scenario) => {
              const isRecommended = (scenario.scenario_key || scenario.id) === 'angry-guest';
              return (
              <div key={scenario.id} className={`bg-surface-container-lowest border-2 rounded-xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col relative overflow-hidden ${isRecommended ? 'border-primary/50' : 'border-outline-variant/20 hover:border-primary/50'}`}>
                
                {isRecommended && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary transform translate-x-8 -translate-y-8 rotate-45 flex items-end justify-center pb-2">
                    <Star className="w-4 h-4 text-white -rotate-45" />
                  </div>
                )}

                <div className="mb-6 flex justify-between items-start">
                  <div className="pr-6">
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.15em] mb-2 block">Scenario Module</span>
                    <h3 className="text-xl font-bold text-primary font-headline leading-tight">{scenario.title}</h3>
                  </div>
                </div>
                
                <p className="text-sm text-on-surface-variant leading-relaxed mb-8 flex-1">
                  {scenario.description}
                </p>
                
                <div className="flex items-center gap-4 mt-auto border-t border-outline-variant/20 pt-6 pb-6">
                  <div className="flex items-center gap-1.5 bg-surface-container px-2.5 py-1.5 rounded-lg">
                    <Clock className="w-3.5 h-3.5 text-secondary" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{scenario.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-1.5 rounded-lg uppercase tracking-widest font-bold ${scenario.difficulty === 'Hard' ? 'bg-error/10 text-error' : scenario.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-600' : 'bg-secondary/10 text-secondary'}`}>
                      {scenario.difficulty}
                    </span>
                  </div>
                </div>

                  <Link href={`/session?scenario=${scenario.scenario_key || scenario.id}`} className="w-full bg-primary/10 text-primary font-bold py-3 rounded-xl text-sm hover:bg-primary hover:text-white transition-colors flex justify-center items-center gap-2">
                  <Play className="w-4 h-4" fill="currentColor" /> Start Scenario
                </Link>
              </div>
            )})}
          </div>
        )}
      </div>
    </main>
  );
}
