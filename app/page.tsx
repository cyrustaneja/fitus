'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/db/supabaseClient';
import { Bot, Dumbbell, Utensils, ChevronDown, Activity, Send, Loader2, RefreshCw } from 'lucide-react';

interface DietItem {
  time: string;
  meal_name: string;
  description: string;
}

interface WorkoutPlan {
  title: string;
  exercises: { name: string; details: string }[];
}

interface AgentPlan {
  diet_plan: DietItem[];
  workout_plan: WorkoutPlan;
  coach_message: string;
}

export default function DashboardPage() {
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [dietContext, setDietContext] = useState('Home');
  const [workoutContext, setWorkoutContext] = useState('Gym');
  
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  
  const [dietExpanded, setDietExpanded] = useState(false);
  const [workoutExpanded, setWorkoutExpanded] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'agent'; text: string }[]>([]);

  const router = require('next/navigation').useRouter();

  useEffect(() => {
    async function fetchSession() {
      if (typeof window === 'undefined') return;
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session && session.user) {
        const { data: parsed } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', session.user.id)
          .single();

        if (parsed?.name) setUserName(parsed.name);
        setIsLoading(false);
        generatePlan();
      } else {
        router.push('/login');
      }
    }
    fetchSession();
  }, [router]);

  async function generatePlan() {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/agent-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dietContext, workoutContext }),
      });
      const data = await res.json();
      if (res.ok) {
        setPlan(data);
      } else {
        throw new Error(data.error || 'Failed to generate plan.');
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Network error.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function sendChatMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!chatMessage.trim() || isChatting) return;
    
    const userText = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', text: userText }]);
    setIsChatting(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(prev => [...prev, { role: 'agent', text: data.reply }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
            <span className="text-2xl animate-spin">🌀</span>
          </div>
          <p className="text-sm font-bold text-slate-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-32 px-3 sm:px-0 font-sans">
      
      <div className="pt-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Today's Protocol</h1>
            <p className="text-sm text-slate-500 font-medium">Hello, {userName || 'Athlete'}</p>
          </div>
          <Link href="/progress" className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700 transition-colors flex items-center gap-2">
            <Activity className="w-4 h-4" /> Progress
          </Link>
        </div>

        <div className="flex items-end gap-2">
          <div className="grid grid-cols-2 gap-3 flex-1">
            <div className="relative">
              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 ml-1 mb-1 block">Diet Context</label>
              <select 
                value={dietContext}
                onChange={(e) => setDietContext(e.target.value)}
                className="w-full appearance-none bg-emerald-50 border border-emerald-100 text-emerald-900 text-sm font-bold rounded-2xl px-3 py-2.5 focus:outline-none"
              >
                <option value="Home">🏡 Home</option>
                <option value="Eating Out">🍔 Eating Out</option>
              </select>
            </div>
            <div className="relative">
              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 ml-1 mb-1 block">Workout Context</label>
              <select 
                value={workoutContext}
                onChange={(e) => setWorkoutContext(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold rounded-2xl px-3 py-2.5 focus:outline-none"
              >
                <option value="Gym">🏋️ Full Gym</option>
                <option value="Home (Dumbbells)">🏠 Home</option>
              </select>
            </div>
          </div>
          <button 
            onClick={generatePlan}
            disabled={isGenerating}
            className="h-10 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Update
          </button>
        </div>
      </div>

      {isGenerating && !plan ? (
        <div className="flex flex-col items-center justify-center py-20 text-emerald-600 gap-3">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="font-bold text-sm animate-pulse">Agents are calculating your protocol...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-red-500 gap-3">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="font-bold text-sm text-center px-4">Agent failed: {error}</p>
          <button onClick={generatePlan} className="mt-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors">
            Try Again
          </button>
        </div>
      ) : plan ? (
        <div className="space-y-4">
          
          {/* Diet Accordion */}
          <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden transition-all duration-300">
            <button 
              onClick={() => setDietExpanded(!dietExpanded)}
              className="w-full p-6 flex items-center justify-between text-left focus:outline-none"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-lg text-slate-900">Diet Protocol</h2>
                  <p className="text-xs font-semibold text-emerald-600">
                    {plan.diet_plan.length} items scheduled (Strict Macros)
                  </p>
                </div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${dietExpanded ? 'rotate-180' : ''}`} />
            </button>
            
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${dietExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-6 pt-2 border-t border-slate-50 space-y-4">
                {plan.diet_plan.map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="text-xs font-bold text-slate-400 w-16 pt-0.5">{item.time}</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{item.meal_name}</p>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Workout Accordion */}
          <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden transition-all duration-300">
            <button 
              onClick={() => setWorkoutExpanded(!workoutExpanded)}
              className="w-full p-6 flex items-center justify-between text-left focus:outline-none"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-lg text-slate-900">Workout Protocol</h2>
                  <p className="text-xs font-semibold text-slate-500">{plan.workout_plan.title}</p>
                </div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${workoutExpanded ? 'rotate-180' : ''}`} />
            </button>
            
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${workoutExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-6 pt-2 border-t border-slate-50 space-y-3">
                {plan.workout_plan.exercises.map((ex, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <span className="text-sm font-bold text-slate-800">{ex.name}</span>
                    <span className="text-xs font-semibold text-slate-500">{ex.details}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      ) : null}

      {/* ─── Integrated Agent Chat ─── */}
      <div className="bg-slate-900 rounded-[2rem] p-6 shadow-xl mt-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        
        {/* Initial Agent Message */}
        <div className="flex items-start gap-4 mb-4 relative z-10">
          <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl rounded-tl-sm text-sm text-slate-300 leading-relaxed">
            <p className="font-bold text-white mb-1">AI Coach</p>
            {isGenerating ? 'Analyzing macros and preparing protocol...' : plan?.coach_message || "Ready when you are."}
          </div>
        </div>

        {/* Chat History */}
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex items-start gap-4 mb-4 relative z-10 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'agent' && (
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                <Bot className="w-5 h-5" />
              </div>
            )}
            <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-sm' : 'bg-slate-800/80 border border-slate-700 text-slate-300 rounded-tl-sm'}`}>
              {msg.role === 'agent' && <p className="font-bold text-white mb-1">AI Coach</p>}
              {msg.text}
            </div>
          </div>
        ))}
        
        {isChatting && (
          <div className="flex items-center gap-2 text-emerald-500 text-sm mb-4">
            <Loader2 className="w-4 h-4 animate-spin" /> Coach is typing...
          </div>
        )}
        
        <form onSubmit={sendChatMessage} className="relative z-10 mt-2">
          <input 
            type="text" 
            placeholder="Ask your coach a question..."
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            disabled={isChatting}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-5 pr-14 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors disabled:opacity-50"
          />
          <button type="submit" disabled={isChatting || !chatMessage.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-emerald-400 transition-colors disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
