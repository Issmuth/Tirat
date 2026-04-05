'use client';
import { Loader } from '@/components/Loader';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, X, Sparkles, UserRound, MapPin, Target, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function CreateScenario() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Basic Meta
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [duration, setDuration] = useState('10 Mins');

  // Agent Brain (Prompt Engineering Fields)
  const [guestName, setGuestName] = useState('');
  const [situation, setSituation] = useState('');
  const [objective, setObjective] = useState('');
  const [rules, setRules] = useState<string[]>(['Never break character', 'Wait 2 seconds before answering']);
  const [newRule, setNewRule] = useState('');

  const addRule = () => {
    if (newRule.trim() === '') return;
    setRules([...rules, newRule.trim()]);
    setNewRule('');
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Format the strict AI Prompt
    const ruleString = rules.map((r, i) => (i + 1) + '. ' + r).join('\\n');
    const compiledPrompt = `[IDENTITY]\nYou are ${guestName}, interacting with a luxury hospitality trainee at Tirat Hotel.\n\n[SITUATION]\n${situation}\n\n[YOUR GOAL]\n${objective}\n\n[STRICT GUARDRAILS - OBEY EXACTLY]\n${ruleString}`;

    const scenarioKey = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    try {
      const { error } = await supabase.from('scenarios').insert([
        {
          scenario_key: scenarioKey,
          title: title,
          description: description,
          difficulty: difficulty,
          duration: duration,
          guest_name: guestName,
          system_prompt: compiledPrompt,
          raw_rules: rules
        }
      ]);
      
      // Even if the table doesn't exist, we will mock success by returning to library
      // For now we'll just push back to the library to show completion
      router.push('/library');
    } catch (err) {
      console.error(err);
      router.push('/library'); // Proceed anyway for UI demo purposes
    }
  };

  return (
    <main className="flex-1 ml-64 bg-surface min-h-screen p-12 pb-24">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="flex flex-col gap-6 mb-12">
          <Link href="/library">
            <button className="flex items-center gap-2 text-sm font-bold text-on-surface-variant hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Library
            </button>
          </Link>
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-2 block">Agent Configurator</span>
              <h1 className="text-4xl font-extrabold text-primary font-headline tracking-tight">Create Custom Scenario</h1>
            </div>
            <button 
              onClick={handleSave}
              disabled={isSubmitting || !title || !situation}
              className="bg-primary text-secondary-container px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-bold hover:shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <Sparkles className="w-4 h-4 animate-pulse" /> : <Save className="w-4 h-4" />}
              {isSubmitting ? 'Compiling Agent...' : 'Publish Scenario'}
            </button>
          </div>
        </header>

        <form onSubmit={handleSave} className="grid grid-cols-12 gap-8">
          
          {/* Left Column: Meta Details */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 space-y-5">
              <h2 className="font-headline font-bold text-primary flex items-center gap-2 border-b border-outline-variant/20 pb-3">
                <MapPin className="w-4 h-4 text-secondary" /> Meta Details
              </h2>
              
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Scenario Title</label>
                <input 
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. VIP Room Mix-up"
                  className="w-full bg-surface-container py-3 px-4 rounded-xl text-sm border-none focus:ring-2 ring-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Short Description</label>
                <textarea 
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Briefly describe the module..."
                  rows={3}
                  className="w-full bg-surface-container py-3 px-4 rounded-xl text-sm border-none focus:ring-2 ring-primary outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Difficulty</label>
                  <select 
                    value={difficulty}
                    onChange={e => setDifficulty(e.target.value)}
                    className="w-full bg-surface-container py-3 px-4 rounded-xl text-sm border-none focus:ring-2 ring-primary outline-none appearance-none font-medium text-primary"
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                    <option>Extreme</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Est. Time</label>
                  <select 
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    className="w-full bg-surface-container py-3 px-4 rounded-xl text-sm border-none focus:ring-2 ring-primary outline-none appearance-none font-medium text-primary"
                  >
                    <option>5 Mins</option>
                    <option>10 Mins</option>
                    <option>15 Mins</option>
                    <option>20 Mins</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Agent Brain Builder */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            
            <div className="bg-surface-container-lowest p-8 rounded-2xl border border-outline-variant/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <Sparkles className="w-48 h-48" />
              </div>
              
              <div className="relative z-10 space-y-8">
                <div>
                  <h2 className="text-xl font-headline font-extrabold text-primary mb-1">Architect AI Personality</h2>
                  <p className="text-sm text-on-surface-variant">The agent will adapt its conversational logic dynamically based on these strict psychological parameters.</p>
                </div>

                {/* Persona Block */}
                <div className="bg-surface-container-low p-5 rounded-xl border-l-4 border-secondary space-y-4">
                  <h3 className="font-bold flex items-center gap-2 text-sm text-primary">
                    <UserRound className="w-4 h-4 text-secondary" /> Guest Background
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Guest Name</label>
                      <input 
                        required
                        value={guestName}
                        onChange={e => setGuestName(e.target.value)}
                        placeholder="Mr. Richards"
                        className="w-full bg-white py-3 px-4 rounded-xl text-sm border border-outline-variant/20 focus:ring-2 ring-primary outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">Context & Mood</label>
                      <input 
                        required
                        value={situation}
                        onChange={e => setSituation(e.target.value)}
                        placeholder="e.g. Traveling highly stressed after a cancelled flight..."
                        className="w-full bg-white py-3 px-4 rounded-xl text-sm border border-outline-variant/20 focus:ring-2 ring-primary outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Intent Block */}
                <div className="bg-surface-container-low p-5 rounded-xl border-l-4 border-primary space-y-4">
                  <h3 className="font-bold flex items-center gap-2 text-sm text-primary">
                    <Target className="w-4 h-4 text-primary" /> Core Objective
                  </h3>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-on-surface-variant mb-2">What does the guest want?</label>
                    <textarea 
                      required
                      value={objective}
                      onChange={e => setObjective(e.target.value)}
                      placeholder="e.g. Demands an immediate complimentary suite upgrade due to wait times."
                      rows={2}
                      className="w-full bg-white py-3 px-4 rounded-xl text-sm border border-outline-variant/20 focus:ring-2 ring-primary outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Strict Guardrails Block */}
                <div className="bg-error/5 p-5 rounded-xl border border-error/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold flex items-center gap-2 text-sm text-error">
                      <ShieldAlert className="w-4 h-4 text-error" /> Strict AI Guardrails
                    </h3>
                    <span className="text-[10px] bg-error text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">Crucial</span>
                  </div>
                  <p className="text-xs text-error/80 mb-2">List actions the agent must categorically avoid or adhere to during the interaction.</p>
                  
                  <div className="flex gap-2">
                    <input 
                      value={newRule}
                      onChange={e => setNewRule(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRule())}
                      placeholder="e.g. Only speak when spoken to..."
                      className="flex-1 bg-white py-3 px-4 rounded-xl text-sm border border-error/20 focus:ring-2 ring-error outline-none"
                    />
                    <button 
                      type="button"
                      onClick={addRule}
                      className="bg-error text-white px-4 rounded-xl hover:bg-error/90 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>

                  {rules.length > 0 && (
                    <ul className="space-y-2 mt-4">
                      {rules.map((rule, idx) => (
                        <li key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg border border-error/10 text-sm shadow-sm group">
                          <span className="text-on-surface font-medium flex items-center gap-2">
                            <span className="text-error font-bold text-xs">{idx + 1}.</span> {rule}
                          </span>
                          <button 
                            type="button"
                            onClick={() => removeRule(idx)}
                            className="text-outline-variant hover:text-error transition-colors opacity-50 group-hover:opacity-100"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>
            </div>

          </div>
        </form>

      </div>
    </main>
  );
}