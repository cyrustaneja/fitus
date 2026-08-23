'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/db/supabaseClient';
import { Flame, ArrowDown, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [userName, setUserName] = useState('Sarah');
  const [currentWeight, setCurrentWeight] = useState(68);
  const [targetWeight, setTargetWeight] = useState(60);
  const [isLoading, setIsLoading] = useState(true);
  const [streak, setStreak] = useState(14);
  const router = require('next/navigation').useRouter();

  useEffect(() => {
    async function fetchSession() {
      if (typeof window === 'undefined') return;
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session && session.user) {
        const { data: parsed } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (parsed) {
          if (parsed.name) setUserName(parsed.name);
          if (parsed.current_weight_kg) setCurrentWeight(Number(parsed.current_weight_kg));
          if (parsed.target_weight_kg) setTargetWeight(Number(parsed.target_weight_kg));
        }
        setIsLoading(false);
      } else {
        router.push('/login');
      }
    }
    fetchSession();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-3xl animate-spin">🌀</span>
          </div>
          <p className="text-sm font-bold text-slate-400">Loading your journey...</p>
        </div>
      </div>
    );
  }

  // Calculate simple progress assuming standard 75kg start for visual mockup
  const currentLost = Math.max(0, 75 - currentWeight);
  const totalToLose = Math.max(1, 75 - targetWeight);
  const progressPct = Math.min(100, Math.round((currentLost / totalToLose) * 100));

  return (
    <div className="max-w-xl mx-auto space-y-12 pb-40 px-2 sm:px-0">
      
      {/* ─── Hero Greeting ─── */}
      <div className="text-center pt-8 sm:pt-12 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-xs font-bold text-orange-600 shadow-sm">
          <Flame className="w-3.5 h-3.5" /> Day {streak} of your Journey
        </div>
        <h1 className="font-heading font-black text-4xl sm:text-5xl text-slate-900 tracking-tight leading-tight">
          Keep climbing,<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            {userName}.
          </span>
        </h1>
        <p className="text-slate-500 font-medium max-w-xs mx-auto text-sm sm:text-base">
          Tap the mic below to log your meals. The AI will pave the path for tomorrow.
        </p>
      </div>

      {/* ─── Minimalist Progress Path ─── */}
      <div className="relative p-6 sm:p-8 rounded-[2rem] bg-white border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden group hover:scale-[1.01] transition-transform duration-500">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none transition-all group-hover:bg-indigo-500/20" />
        
        <div className="flex justify-between items-end mb-6">
          <div>
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-1">Current Milestone</h3>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading font-black text-4xl text-slate-900">{currentWeight}</span>
              <span className="text-xl text-slate-400 font-bold">kg</span>
            </div>
          </div>
          <div className="text-right">
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-1">Target</h3>
            <div className="flex items-baseline gap-1.5 justify-end">
              <span className="font-heading font-black text-4xl text-slate-900">{targetWeight}</span>
              <span className="text-xl text-slate-400 font-bold">kg</span>
            </div>
          </div>
        </div>

        <div className="relative w-full h-5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
            style={{ width: `${Math.max(10, progressPct)}%` }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
          </div>
        </div>
      </div>

      {/* ─── Today's Journey Nodes ─── */}
      <div className="space-y-6 pt-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
        <h3 className="font-bold text-slate-800 text-xl ml-2 flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-500" /> Today's Focus
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-[2rem] bg-gradient-to-br from-rose-50 to-orange-50/50 border border-orange-100/60 hover:shadow-xl hover:shadow-orange-100/50 transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-white text-orange-500 flex items-center justify-center font-bold text-2xl mb-5 shadow-sm">
              🥗
            </div>
            <h4 className="font-black text-slate-800 text-lg mb-1.5">Diet Protocol</h4>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">Prioritize 100g of protein and high-volume fiber today.</p>
          </div>

          <div className="p-6 rounded-[2rem] bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-indigo-100/60 hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-white text-indigo-500 flex items-center justify-center font-bold text-2xl mb-5 shadow-sm">
              🏋️
            </div>
            <h4 className="font-black text-slate-800 text-lg mb-1.5">Hypertrophy</h4>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">Upper Body Push. Aim for 2-3 RIR on all working sets.</p>
          </div>
        </div>
      </div>

      {/* ─── Arrow to Logger ─── */}
      <div className="flex flex-col items-center justify-center pt-8 pb-10 opacity-60 animate-bounce">
        <ArrowDown className="w-6 h-6 text-slate-400" />
      </div>
    </div>
  );
}
