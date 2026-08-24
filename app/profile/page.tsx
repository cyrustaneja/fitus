'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/db/supabaseClient';
import { Loader2, Save, LogOut, ChevronDown, Activity, User, Utensils } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  const [expandedSection, setExpandedSection] = useState<'bio' | 'lifestyle' | 'diet'>('bio');

  const router = require('next/navigation').useRouter();

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      
      // Initialize missing JSON fields if they don't exist
      const loadedProfile = {
        ...data,
        disliked_foods: data.disliked_foods || [],
        allergies: data.allergies || [],
        uses_protein_powder: data.uses_protein_powder ?? true,
        allows_eggs: data.allows_eggs ?? true,
        allows_dairy: data.allows_dairy ?? true,
      };
      
      setProfile(loadedProfile);
      setIsLoading(false);
    }
    loadProfile();
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/user/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      
      if (res.ok) {
        setMessage('Profile updated! Your new plans will strictly follow these rules.');
        sessionStorage.removeItem('fitus_plan'); // Force regen
      } else {
        setMessage('Failed to update profile.');
      }
    } catch (err) {
      setMessage('Error updating profile.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    sessionStorage.clear();
    router.push('/login');
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans overflow-x-hidden">
      
      {/* ─── Header ─── */}
      <div className="bg-white px-5 pt-10 pb-8 rounded-b-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center relative z-10">
        <p className="text-xs font-bold text-emerald-600 tracking-wider uppercase mb-2">Algorithm Inputs</p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">AI Settings</h1>
        <p className="text-xs font-medium text-slate-500 mt-2 max-w-[280px] mx-auto">
          The Agents will strictly obey these constraints when generating your daily plans.
        </p>
      </div>

      <div className="max-w-xl mx-auto px-5 pt-8 space-y-4">
        
        <form onSubmit={handleSave} className="space-y-4">
          
          {/* ─── Section 1: Core Biometrics ─── */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <button type="button" onClick={() => setExpandedSection('bio')} className="w-full p-6 flex items-center justify-between text-left">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><User className="w-5 h-5" /></div>
                <div><h2 className="font-black text-lg text-slate-900 tracking-tight">Core Biometrics</h2><p className="text-xs font-bold text-slate-500 mt-0.5">Height, Weight & Goals</p></div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${expandedSection === 'bio' ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-300 overflow-hidden ${expandedSection === 'bio' ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-6 space-y-4 pt-2 border-t border-slate-50">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Full Name</label>
                  <input type="text" value={profile?.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Sex</label>
                    <select value={profile?.sex || 'male'} onChange={e => setProfile({...profile, sex: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none appearance-none">
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Age</label>
                    <input type="number" value={profile?.age || ''} onChange={e => setProfile({...profile, age: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Height (cm)</label>
                    <input type="number" value={profile?.height_cm || ''} onChange={e => setProfile({...profile, height_cm: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Body Fat %</label>
                    <input type="number" placeholder="Optional" value={profile?.body_fat_pct || ''} onChange={e => setProfile({...profile, body_fat_pct: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Weight (kg)</label>
                    <input type="number" step="0.1" value={profile?.current_weight_kg || ''} onChange={e => setProfile({...profile, current_weight_kg: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Target (kg)</label>
                    <input type="number" step="0.1" value={profile?.target_weight_kg || ''} onChange={e => setProfile({...profile, target_weight_kg: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Target Daily Steps</label>
                  <input type="number" value={profile?.avg_steps_target || 10000} onChange={e => setProfile({...profile, avg_steps_target: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 outline-none" />
                </div>
              </div>
            </div>
          </div>

          {/* ─── Section 2: Lifestyle ─── */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <button type="button" onClick={() => setExpandedSection('lifestyle')} className="w-full p-6 flex items-center justify-between text-left">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center"><Activity className="w-5 h-5" /></div>
                <div><h2 className="font-black text-lg text-slate-900 tracking-tight">Lifestyle</h2><p className="text-xs font-bold text-slate-500 mt-0.5">Activity & Schedule</p></div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${expandedSection === 'lifestyle' ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-300 overflow-hidden ${expandedSection === 'lifestyle' ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-6 space-y-4 pt-2 border-t border-slate-50">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Activity Level</label>
                  <select value={profile?.activity_level || 'sedentary'} onChange={e => setProfile({...profile, activity_level: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-blue-500 outline-none appearance-none">
                    <option value="sedentary">Sedentary (Office Job)</option>
                    <option value="lightly_active">Lightly Active (1-3 days/wk)</option>
                    <option value="moderately_active">Moderately Active (3-5 days/wk)</option>
                    <option value="very_active">Very Active (6-7 days/wk)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Occupation</label>
                  <input type="text" placeholder="e.g. Desk Worker" value={profile?.occupation || ''} onChange={e => setProfile({...profile, occupation: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Typical Sleep Schedule</label>
                  <input type="text" placeholder="e.g. 11 PM to 7 AM" value={profile?.sleep_schedule || ''} onChange={e => setProfile({...profile, sleep_schedule: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-blue-500 outline-none" />
                </div>
              </div>
            </div>
          </div>

          {/* ─── Section 3: Diet & Food ─── */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <button type="button" onClick={() => setExpandedSection('diet')} className="w-full p-6 flex items-center justify-between text-left">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center"><Utensils className="w-5 h-5" /></div>
                <div><h2 className="font-black text-lg text-slate-900 tracking-tight">Dietary Rules</h2><p className="text-xs font-bold text-slate-500 mt-0.5">Preferences & Restrictions</p></div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${expandedSection === 'diet' ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-300 overflow-hidden ${expandedSection === 'diet' ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-6 space-y-4 pt-2 border-t border-slate-50">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Diet Type</label>
                  <select value={profile?.diet_type || 'non_vegetarian'} onChange={e => setProfile({...profile, diet_type: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-orange-500 outline-none appearance-none">
                    <option value="vegetarian">Vegetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="eggitarian">Eggitarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="keto">Keto</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" checked={profile?.allows_dairy ?? true} onChange={e => setProfile({...profile, allows_dairy: e.target.checked})} className="w-5 h-5 accent-orange-500" />
                    <span className="text-sm font-bold text-slate-700">Allows Dairy</span>
                  </label>
                  <label className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" checked={profile?.uses_protein_powder ?? true} onChange={e => setProfile({...profile, uses_protein_powder: e.target.checked})} className="w-5 h-5 accent-orange-500" />
                    <span className="text-sm font-bold text-slate-700">Uses Whey/Protein</span>
                  </label>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Disliked Foods (Comma Separated)</label>
                  <input type="text" placeholder="e.g. broccoli, fish" value={profile?.disliked_foods?.join(', ') || ''} onChange={e => setProfile({...profile, disliked_foods: e.target.value.split(',').map(s=>s.trim())})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-orange-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Allergies (Comma Separated)</label>
                  <input type="text" placeholder="e.g. peanuts" value={profile?.allergies?.join(', ') || ''} onChange={e => setProfile({...profile, allergies: e.target.value.split(',').map(s=>s.trim())})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-orange-500 outline-none" />
                </div>
                
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Cooking Ability</label>
                  <select value={profile?.cooking_ability || 'basic'} onChange={e => setProfile({...profile, cooking_ability: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-orange-500 outline-none appearance-none">
                    <option value="none">None (Only Pre-packaged/Raw)</option>
                    <option value="basic">Basic (Can boil, fry eggs)</option>
                    <option value="intermediate">Intermediate (Can follow recipes)</option>
                    <option value="advanced">Advanced (Masterchef)</option>
                  </select>
                </div>

              </div>
            </div>
          </div>

          {message && <p className="text-sm font-bold text-emerald-600 text-center">{message}</p>}

          <div className="pt-4 pb-8 space-y-4">
            <button type="submit" disabled={isSaving} className="w-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 rounded-2xl py-4 font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-600 disabled:opacity-50 transition-all active:scale-95">
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save All Settings
            </button>
            <button type="button" onClick={handleLogout} className="w-full bg-transparent text-slate-400 py-4 font-bold text-sm flex items-center justify-center gap-2 hover:text-slate-600 transition-colors">
              <LogOut className="w-5 h-5" />
              Switch Test User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
