'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/db/supabaseClient';
import { Bot, Dumbbell, Utensils, ChevronDown, Activity, Send, Loader2, RefreshCw, Flame, Target } from 'lucide-react';

interface DietItem {
  time: string;
  meal_name: string;
  description: string;
}

interface WorkoutPlan {
  title: string;
  exercises: { name: string; details: string; video_search_query?: string }[];
}

interface Macros {
  calorie_target: number;
  protein_target_g: number;
  fat_target_g: number;
  carbs_target_g: number;
  step_target: number;
}

interface AgentPlan {
  diet_plan: DietItem[];
  workout_plan: WorkoutPlan;
  coach_message: string;
  macros: Macros;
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
        
        const cachedPlan = sessionStorage.getItem('fitus_plan');
        const cachedDate = sessionStorage.getItem('fitus_plan_date');
        const today = new Date().toDateString();
        
        if (cachedPlan && cachedDate === today) {
          setPlan(JSON.parse(cachedPlan));
        } else {
          generatePlan();
        }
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
        sessionStorage.setItem('fitus_plan', JSON.stringify(data));
        sessionStorage.setItem('fitus_plan_date', new Date().toDateString());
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
        body: JSON.stringify({ message: userText, current_plan: plan }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(prev => [...prev, { role: 'agent', text: data.reply }]);
        
        // If the AI decided to modify the plan, update the UI and Cache instantly
        if (data.updated_diet_plan || data.updated_workout_plan) {
          const newPlan = { ...plan };
          if (data.updated_diet_plan) newPlan.diet_plan = data.updated_diet_plan;
          if (data.updated_workout_plan) newPlan.workout_plan = data.updated_workout_plan;
          
          setPlan(newPlan as any);
          sessionStorage.setItem('fitus_plan', JSON.stringify(newPlan));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatting(false);
    }
  }

  const CircularProgress = ({ value, max, label, color, size = 60 }: any) => {
    const radius = size / 2 - 4;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (value / max) * circumference;
    const colorClass = color === 'emerald' ? 'stroke-emerald-500' : color === 'blue' ? 'stroke-blue-500' : 'stroke-amber-500';
    return (
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg className="transform -rotate-90 w-full h-full">
            <circle cx={size/2} cy={size/2} r={radius} className="stroke-slate-100" strokeWidth="6" fill="transparent" />
            <circle cx={size/2} cy={size/2} r={radius} className={`${colorClass} transition-all duration-1000 ease-out`} strokeWidth="6" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" fill="transparent" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-xs font-black text-slate-800">{value}</span>
            <span className="text-[8px] font-bold text-slate-400 -mt-1 uppercase">{label}</span>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 flex items-center justify-center backdrop-blur-xl border border-emerald-500/30">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          </div>
          <p className="text-sm font-bold text-slate-400">Loading Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans overflow-x-hidden">
      
      {/* ─── Premium Header ─── */}
      <div className="bg-white px-5 pt-8 pb-6 rounded-b-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative z-10">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-emerald-600 tracking-wider uppercase mb-1">Today's Protocol</p>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ready, {userName?.split(' ')[0] || 'Athlete'}?</h1>
            </div>
            <div className="flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span className="text-sm font-bold text-orange-600">12 Day Streak</span>
            </div>
          </div>

          <div className="flex items-end gap-3">
            <div className="grid grid-cols-2 gap-3 flex-1">
              <div className="relative bg-slate-50 rounded-2xl border border-slate-100 p-1">
                <select 
                  value={dietContext}
                  onChange={(e) => setDietContext(e.target.value)}
                  className="w-full appearance-none bg-transparent text-slate-700 text-sm font-bold px-3 py-2 focus:outline-none"
                >
                  <option value="Home">🏡 Home Diet</option>
                  <option value="Eating Out">🍔 Eating Out</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <div className="relative bg-slate-50 rounded-2xl border border-slate-100 p-1">
                <select 
                  value={workoutContext}
                  onChange={(e) => setWorkoutContext(e.target.value)}
                  className="w-full appearance-none bg-transparent text-slate-700 text-sm font-bold px-3 py-2 focus:outline-none"
                >
                  <option value="Gym">🏋️ Gym</option>
                  <option value="Home (Dumbbells)">🏠 Home DB</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <button 
              onClick={generatePlan}
              disabled={isGenerating}
              className="h-12 w-12 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-all disabled:opacity-50 shadow-lg shadow-slate-900/20 active:scale-95"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-5 pt-6 space-y-6">
        
        {/* ─── Gamified Macros Dashboard ─── */}
        {plan?.macros && !isGenerating && (
          <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target</span>
              </div>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">{plan.macros.calorie_target}<span className="text-sm font-bold text-slate-400 ml-1">kcal</span></p>
            </div>
            <div className="flex gap-4">
              <CircularProgress value={plan.macros.protein_target_g} max={300} label="Pro" color="emerald" size={56} />
              <CircularProgress value={plan.macros.carbs_target_g} max={500} label="Carb" color="blue" size={56} />
              <CircularProgress value={plan.macros.fat_target_g} max={200} label="Fat" color="amber" size={56} />
            </div>
          </div>
        )}

        {isGenerating && !plan ? (
          <div className="flex flex-col items-center justify-center py-24 text-emerald-600 gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-100"></div>
              <div className="absolute top-0 left-0 w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="font-bold text-sm tracking-wide">Agents are crunching your protocol...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-red-500 gap-3 bg-white rounded-[2rem] border border-red-100 shadow-sm p-6">
            <div className="w-16 h-16 rounded-3xl bg-red-50 flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <p className="font-bold text-sm text-center">System Override: {error}</p>
            <button onClick={generatePlan} className="mt-4 text-sm font-bold bg-slate-900 text-white px-6 py-3 rounded-xl transition-transform active:scale-95 shadow-lg shadow-slate-900/20">
              Recalculate Protocol
            </button>
          </div>
        ) : plan ? (
          <div className="space-y-4">
            
            {/* Diet Accordion */}
            <div className="bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden transition-all duration-500">
              <button 
                onClick={() => setDietExpanded(!dietExpanded)}
                className="w-full p-6 flex items-center justify-between text-left focus:outline-none bg-gradient-to-br from-white to-slate-50/50 hover:to-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100/50 text-emerald-600 flex items-center justify-center shadow-sm">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-black text-lg text-slate-900 tracking-tight">Diet Protocol</h2>
                    <p className="text-xs font-bold text-slate-500 mt-0.5">
                      {plan.diet_plan.length} items • Strictly Macro-Matched
                    </p>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center transition-transform duration-500 ${dietExpanded ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-4 h-4 text-slate-600" />
                </div>
              </button>
              
              <div className={`transition-all duration-500 ease-in-out overflow-hidden ${dietExpanded ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-6 pb-6 space-y-6 pt-2">
                  {plan.diet_plan.map((item, idx) => (
                    <div key={idx} className="flex gap-4 relative">
                      {/* Timeline Line */}
                      {idx !== plan.diet_plan.length - 1 && (
                        <div className="absolute left-1.5 top-6 bottom-[-24px] w-0.5 bg-slate-100"></div>
                      )}
                      {/* Timeline Dot */}
                      <div className="w-3 h-3 rounded-full bg-emerald-400 ring-4 ring-white relative top-1 shrink-0 z-10 shadow-sm"></div>
                      
                      <div className="flex-1 -mt-1">
                        <div className="flex items-baseline justify-between mb-1">
                          <p className="text-base font-black text-slate-800">{item.meal_name}</p>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded-md">{item.time}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-500 leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Workout Accordion */}
            <div className="bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden transition-all duration-500">
              <button 
                onClick={() => setWorkoutExpanded(!workoutExpanded)}
                className="w-full p-6 flex items-center justify-between text-left focus:outline-none bg-gradient-to-br from-white to-slate-50/50 hover:to-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100/50 text-indigo-600 flex items-center justify-center shadow-sm">
                    <Dumbbell className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-black text-lg text-slate-900 tracking-tight">Workout Protocol</h2>
                    <p className="text-xs font-bold text-slate-500 mt-0.5 max-w-[200px] truncate">{plan.workout_plan.title}</p>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center transition-transform duration-500 ${workoutExpanded ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-4 h-4 text-slate-600" />
                </div>
              </button>
              
              <div className={`transition-all duration-500 ease-in-out overflow-hidden ${workoutExpanded ? 'max-h-[2500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-6 pb-6 pt-2 space-y-4">
                  {plan.workout_plan.exercises.map((ex, idx) => (
                    <div key={idx} className="flex flex-col p-4 bg-slate-50 rounded-2xl border border-slate-100/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-800">{ex.name}</span>
                        <span className="text-xs font-black text-indigo-600 bg-indigo-100/50 px-2 py-1 rounded-md">{ex.details}</span>
                      </div>
                      
                      {ex.video_search_query && (
                        <div className="w-full aspect-video bg-slate-200 rounded-xl overflow-hidden shadow-inner">
                          <iframe 
                            width="100%" 
                            height="100%" 
                            src={`https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(ex.video_search_query)}`}
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                            className="w-full h-full"
                          ></iframe>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        ) : null}

        {/* ─── Integrated Premium Agent Chat ─── */}
        <div className="bg-[#0B0F19] rounded-[2.5rem] p-6 shadow-2xl mt-8 relative overflow-hidden border border-slate-800">
          {/* Glassmorphic glow effects */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
          
          {/* Initial Agent Message */}
          <div className="flex items-start gap-4 mb-6 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.3)] border border-emerald-400/50">
              <Bot className="w-6 h-6" />
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-3xl rounded-tl-sm text-sm text-slate-300 leading-relaxed shadow-xl">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-wider mb-1">AI Coach System</p>
              {isGenerating ? 'Analyzing biometrics and calculating strict protocol vectors...' : plan?.coach_message || "System online. Waiting for athlete input."}
            </div>
          </div>

          {/* Chat History */}
          <div className="space-y-6 mb-6">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex items-start gap-4 relative z-10 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {msg.role === 'agent' && (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.2)] border border-emerald-400/50">
                    <Bot className="w-5 h-5" />
                  </div>
                )}
                <div className={`p-4 rounded-3xl text-sm leading-relaxed max-w-[85%] ${msg.role === 'user' ? 'bg-emerald-500 text-white rounded-tr-sm shadow-lg shadow-emerald-500/20' : 'bg-white/5 backdrop-blur-md border border-white/10 text-slate-300 rounded-tl-sm'}`}>
                  {msg.role === 'agent' && <p className="text-[10px] font-black text-emerald-400 uppercase tracking-wider mb-1">AI Coach System</p>}
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          
          {isChatting && (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 animate-pulse">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
              Processing Request...
            </div>
          )}
          
          <form onSubmit={sendChatMessage} className="relative z-10">
            <input 
              type="text" 
              placeholder="Ask for an alternative exercise or meal..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              disabled={isChatting}
              className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors disabled:opacity-50 shadow-inner"
            />
            <button type="submit" disabled={isChatting || !chatMessage.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
