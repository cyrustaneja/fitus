'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/db/supabaseClient';
import { Loader2, Save, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  const router = require('next/navigation').useRouter();

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (data) setProfile(data);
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
        body: JSON.stringify({
          name: profile.name,
          age: Number(profile.age),
          height_cm: Number(profile.height_cm),
          current_weight_kg: Number(profile.current_weight_kg),
          target_weight_kg: Number(profile.target_weight_kg),
          activity_level: profile.activity_level
        })
      });
      
      if (res.ok) {
        setMessage('Profile updated! New plans will use this data.');
        sessionStorage.removeItem('fitus_plan'); // Clear cache to force regen on home page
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
      <div className="bg-white px-5 pt-10 pb-8 rounded-b-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
        <p className="text-xs font-bold text-emerald-600 tracking-wider uppercase mb-2">Account</p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Your Profile</h1>
      </div>

      <div className="max-w-xl mx-auto px-5 pt-8 space-y-6">
        
        <form onSubmit={handleSave} className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Name</label>
            <input type="text" value={profile?.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Age</label>
              <input type="number" value={profile?.age || ''} onChange={e => setProfile({...profile, age: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Height (cm)</label>
              <input type="number" value={profile?.height_cm || ''} onChange={e => setProfile({...profile, height_cm: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={profile?.current_weight_kg || ''} onChange={e => setProfile({...profile, current_weight_kg: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Target (kg)</label>
              <input type="number" step="0.1" value={profile?.target_weight_kg || ''} onChange={e => setProfile({...profile, target_weight_kg: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 block mb-1">Activity Level</label>
            <select value={profile?.activity_level || 'sedentary'} onChange={e => setProfile({...profile, activity_level: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:border-emerald-500 outline-none appearance-none">
              <option value="sedentary">Sedentary (Office Job)</option>
              <option value="lightly_active">Lightly Active (1-3 days/wk)</option>
              <option value="moderately_active">Moderately Active (3-5 days/wk)</option>
              <option value="very_active">Very Active (6-7 days/wk)</option>
            </select>
          </div>

          {message && <p className="text-sm font-bold text-emerald-600 text-center">{message}</p>}

          <button type="submit" disabled={isSaving} className="w-full bg-slate-900 text-white rounded-2xl py-4 font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50">
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Profile
          </button>
        </form>

        <button onClick={handleLogout} className="w-full bg-red-50 text-red-600 border border-red-100 rounded-2xl py-4 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100 transition-colors">
          <LogOut className="w-5 h-5" />
          Log Out & Switch User
        </button>

      </div>
    </div>
  );
}
