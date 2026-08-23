'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/db/supabaseClient';
import { Bot, Dumbbell, Utensils, MessageSquare, ChevronDown, Activity, Send } from 'lucide-react';

export default function DashboardPage() {
  const [userName, setUserName] = useState('');
  const [currentWeight, setCurrentWeight] = useState(0);
  const [targetWeight, setTargetWeight] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  
  // Context States
  const [dietContext, setDietContext] = useState('home');
  const [workoutContext, setWorkoutContext] = useState('gym');
  
  // Chat State
  const [chatMessage, setChatMessage] = useState('');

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
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
            <span className="text-2xl animate-spin">🌀</span>
          </div>
          <p className="text-sm font-bold text-slate-400">Consulting agents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-8 pb-32 px-3 sm:px-0 font-sans">
      
      {/* ─── Header & Context Selectors ─── */}
      <div className="pt-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Today's Protocol</h1>
            <p className="text-sm text-slate-500 font-medium">Auto-generated for {userName}</p>
          </div>
          <Link href="/progress" className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700 transition-colors flex items-center gap-2">
            <Activity className="w-4 h-4" /> Progress
          </Link>
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 ml-1 mb-1 block">Diet Context</label>
            <div className="relative">
              <select 
                value={dietContext}
                onChange={(e) => setDietContext(e.target.value)}
                className="w-full appearance-none bg-emerald-50 border border-emerald-100 text-emerald-900 text-sm font-bold rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              >
                <option value="home">🏡 Eating at Home</option>
                <option value="order">🍔 Ordering Out</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600 pointer-events-none" />
            </div>
          </div>
          <div className="relative">
            <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 ml-1 mb-1 block">Workout Context</label>
            <div className="relative">
              <select 
                value={workoutContext}
                onChange={(e) => setWorkoutContext(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-slate-500/20 transition-all"
              >
                <option value="gym">🏋️ Full Gym</option>
                <option value="home">🏠 Home (Dumbbells)</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Detailed Plan Cards ─── */}
      <div className="space-y-4">
        
        {/* Diet Card */}
        <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg text-slate-900">Diet Protocol</h2>
              <p className="text-xs font-semibold text-emerald-600">Target: 100g Protein · 1600 kcal</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="text-xs font-bold text-slate-400 w-16 pt-0.5">08:30 AM</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">Breakfast</p>
                <p className="text-sm text-slate-600">3 Protein Roti, 200g Paneer, 1 glass Milk</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-xs font-bold text-slate-400 w-16 pt-0.5">13:00 PM</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">Lunch</p>
                <p className="text-sm text-slate-600">1 cup Rice, Dal, Mixed Veg, 150g Chicken</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-xs font-bold text-slate-400 w-16 pt-0.5">16:30 PM</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">Snack</p>
                <p className="text-sm text-slate-600">Protein Shake, 1 Apple, Nuts</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-xs font-bold text-slate-400 w-16 pt-0.5">20:00 PM</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">Dinner</p>
                <p className="text-sm text-slate-600">2 Protein Roti, Fish Curry, Salad</p>
              </div>
            </div>
          </div>
        </div>

        {/* Workout Card */}
        <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg text-slate-900">Workout Protocol</h2>
              <p className="text-xs font-semibold text-slate-500">Upper Body Push · 75 mins</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-800">Dynamic Warmup</span>
              <span className="text-xs font-bold text-slate-400">5 min</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-800">Bench Press</span>
              <span className="text-xs font-semibold text-slate-500">3 sets × 8 reps @ 60kg</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-800">Dumbbell Rows</span>
              <span className="text-xs font-semibold text-slate-500">3 sets × 10 reps @ 20kg</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-800">Overhead Press</span>
              <span className="text-xs font-semibold text-slate-500">3 sets × 8 reps @ 40kg</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-800">Tricep Extensions</span>
              <span className="text-xs font-semibold text-slate-500">3 sets × 12 reps @ 15kg</span>
            </div>
          </div>
        </div>

      </div>

      {/* ─── Integrated Agent Chat ─── */}
      <div className="bg-slate-900 rounded-[2rem] p-6 shadow-xl mt-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        <div className="flex items-start gap-4 mb-6 relative z-10">
          <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl rounded-tl-sm text-sm text-slate-300 leading-relaxed">
            <p className="font-bold text-white mb-1">AI Agent</p>
            I've tailored this protocol specifically for your target of 60kg. We've swapped regular roti for protein roti to ensure you hit that 100g protein goal. Any questions about today's plan?
          </div>
        </div>
        
        <div className="relative z-10">
          <input 
            type="text" 
            placeholder="Ask about today's plan..."
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-5 pr-14 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-emerald-400 transition-colors">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
