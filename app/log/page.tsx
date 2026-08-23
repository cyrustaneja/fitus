'use client';

import VoiceLogger from '@/components/VoiceLogger';
import { Utensils, Dumbbell, GlassWater, Moon } from 'lucide-react';

export default function LogPage() {
  return (
    <div className="max-w-xl mx-auto space-y-10 pb-32 px-4 sm:px-0 font-sans">
      
      <div className="pt-10 text-center space-y-3">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Log Your Day</h1>
        <p className="text-sm text-slate-500 font-medium">Use the voice logger below, or tap a quick action.</p>
      </div>

      {/* Voice Logger is injected here directly */}
      <div className="relative z-10 flex justify-center py-8">
        <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full" />
        <VoiceLogger />
      </div>

      <div className="space-y-4 pt-4">
        <h3 className="font-bold text-slate-800 text-lg ml-1">Quick Add</h3>
        
        <div className="grid grid-cols-2 gap-3" onClick={() => document.getElementById('voice-log-fab')?.click()}>
          <button className="flex flex-col items-center justify-center p-6 rounded-3xl bg-orange-50 border border-orange-100/60 hover:bg-orange-100/50 transition-colors">
            <Utensils className="w-8 h-8 text-orange-500 mb-3" />
            <span className="font-bold text-sm text-slate-800">Add Meal</span>
          </button>
          
          <button className="flex flex-col items-center justify-center p-6 rounded-3xl bg-indigo-50 border border-indigo-100/60 hover:bg-indigo-100/50 transition-colors">
            <Dumbbell className="w-8 h-8 text-indigo-500 mb-3" />
            <span className="font-bold text-sm text-slate-800">Log Workout</span>
          </button>

          <button className="flex flex-col items-center justify-center p-6 rounded-3xl bg-blue-50 border border-blue-100/60 hover:bg-blue-100/50 transition-colors">
            <GlassWater className="w-8 h-8 text-blue-500 mb-3" />
            <span className="font-bold text-sm text-slate-800">Water</span>
          </button>

          <button className="flex flex-col items-center justify-center p-6 rounded-3xl bg-purple-50 border border-purple-100/60 hover:bg-purple-100/50 transition-colors">
            <Moon className="w-8 h-8 text-purple-500 mb-3" />
            <span className="font-bold text-sm text-slate-800">Sleep</span>
          </button>
        </div>
      </div>
    </div>
  );
}
