'use client';

import { FileCheck, Plus, Search, Trash2, Edit3, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader } from '@/components/Loader';

type Sop = {
  id: string;
  title: string;
  type: string; // 'default', 'custom', 'manual', 'rubric'
  content: string;
};

export default function SopsManager() {
  const [sops, setSops] = useState<Sop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Sop>>({});
  const [isCreating, setIsCreating] = useState(false);

  async function fetchSops() {
    const { data, error } = await supabase
      .from('sops')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setSops(data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    fetchSops();
  }, []);

  const handleSave = async () => {
    if (isEditing) {
      const { error } = await supabase
        .from('sops')
        .update({ title: editForm.title, type: editForm.type, content: editForm.content })
        .eq('id', isEditing);
      
      if (!error) {
        setIsEditing(null);
        fetchSops();
      }
    } else if (isCreating) {
      const { error } = await supabase
        .from('sops')
        .insert([{ title: editForm.title, type: editForm.type || 'custom', content: editForm.content }]);
      
      if (!error) {
        setIsCreating(false);
        fetchSops();
      }
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this SOP? Scenarios referencing it might be affected.");
    if (confirmed) {
      await supabase.from('sops').delete().eq('id', id);
      fetchSops();
    }
  };

  const startEdit = (sop: Sop) => {
    setIsEditing(sop.id);
    setEditForm(sop);
  };

  const startCreate = () => {
    setIsCreating(true);
    setEditForm({ title: '', type: 'custom', content: '' });
  };

  const cancelEdit = () => {
    setIsEditing(null);
    setIsCreating(false);
    setEditForm({});
  };

  if (isLoading) return <Loader message="Loading Context Dictionary" />;

  return (
    <main className="flex-1 ml-64 bg-surface min-h-screen p-12">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col gap-8 mb-12">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-bold mb-2 block">Knowledge Base</span>
              <h1 className="text-4xl font-extrabold text-primary font-headline tracking-tight">Context Dictionary</h1>
              <p className="text-sm text-on-surface-variant mt-2 max-w-xl">
                Manage the standard operating procedures (SOPs), manuals, and rubrics used to ground the AI evaluation pipeline.
              </p>
            </div>
            {!isCreating && !isEditing && (
              <button onClick={startCreate} className="bg-primary text-white border border-primary/20 px-6 py-3 rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-primary/20 hover:scale-95 transition-transform">
                <Plus className="w-4 h-4" />
                Add Context Record
              </button>
            )}
          </div>
        </header>

        {(isCreating || isEditing) && (
          <div className="bg-surface-container-lowest border-2 border-primary/20 rounded-2xl p-8 mb-8 shadow-xl">
            <h2 className="text-xl font-bold text-primary mb-6">{isCreating ? 'Create New Record' : 'Edit Record'}</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">Title</label>
                  <input 
                    type="text" 
                    value={editForm.title || ''} 
                    onChange={e => setEditForm({...editForm, title: e.target.value})}
                    className="w-full bg-surface-container p-4 rounded-xl border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    placeholder="e.g., The 15/5 Rule"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">Record Type</label>
                  <select 
                    value={editForm.type || 'custom'} 
                    onChange={e => setEditForm({...editForm, type: e.target.value})}
                    className="w-full bg-surface-container p-4 rounded-xl border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none appearance-none"
                  >
                    <option value="default">Default SOP</option>
                    <option value="custom">Custom SOP</option>
                    <option value="manual">Service Manual</option>
                    <option value="rubric">Industry Rubric</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">Content Payload</label>
                <textarea 
                  value={editForm.content || ''} 
                  onChange={e => setEditForm({...editForm, content: e.target.value})}
                  className="w-full bg-surface-container p-4 rounded-xl border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none min-h-[250px] font-mono text-sm leading-relaxed"
                  placeholder="Paste the exact protocol, rubric details, or checklist items here..."
                />
                <p className="text-xs text-on-surface-variant mt-2 italic">The AI uses this exact text to evaluate the session. Be specific and structured.</p>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={handleSave} className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary-container transition-colors shadow-lg">
                  <Save className="w-4 h-4" /> Save Record
                </button>
                <button onClick={cancelEdit} className="bg-surface-container-high text-on-surface px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-outline-variant/30 transition-colors">
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {sops.map(sop => (
            <div key={sop.id} className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-6 shadow-sm hover:border-primary/30 transition-all flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-secondary/10 text-secondary text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md">
                    {sop.type.toUpperCase()}
                  </span>
                  <h3 className="text-lg font-bold text-primary font-headline">{sop.title}</h3>
                </div>
                <div className="bg-surface-container/50 p-4 rounded-lg mt-4 border border-outline-variant/10">
                  <p className="text-sm text-on-surface-variant font-mono line-clamp-3 leading-relaxed">
                    {sop.content}
                  </p>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0 md:justify-center border-t md:border-t-0 md:border-l border-outline-variant/20 pt-4 md:pt-0 md:pl-6">
                <button onClick={() => startEdit(sop)} className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-surface-container hover:bg-primary/10 hover:text-primary text-on-surface-variant transition-colors text-sm font-bold w-full">
                  <Edit3 className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => handleDelete(sop.id)} className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-surface-container hover:bg-error/10 hover:text-error text-on-surface-variant transition-colors text-sm font-bold w-full">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
          {sops.length === 0 && !isLoading && (
            <div className="text-center p-12 text-on-surface-variant">No context records found.</div>
          )}
        </div>
      </div>
    </main>
  );
}