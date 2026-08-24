'use client';

import { useState } from 'react';
import VoiceLogger from '@/components/VoiceLogger';
import { Utensils, Dumbbell, GlassWater, Moon, X, Check, Loader2 } from 'lucide-react';

export default function LogPage() {
  const [activeModal, setActiveModal] = useState<'meal' | 'workout' | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  
  const [workoutName, setWorkoutName] = useState('');

  async function handleManualSave() {
    setIsSaving(true);
    let payload = {};
    if (activeModal === 'meal') {
      payload = { type: 'meal', data: { name: mealName, calories: Number(calories) || 0, protein_g: 0, carbs_g: 0, fat_g: 0 } };
    } else {
      payload = { type: 'workout', data: { name: workoutName, sets: 0, reps: 0, weight_lbs: 0, duration_mins: 30 } };
    }

    try {
      await fetch('/api/manual-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setActiveModal(null);
      setMealName('');
      setCalories('');
      setWorkoutName('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans overflow-x-hidden relative">
      
      {/* ─── Premium Header ─── */}
      <div className="bg-white px-5 pt-10 pb-8 rounded-b-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative z-10 text-center">
        <p className="text-xs font-bold text-emerald-600 tracking-wider uppercase mb-2">Quantify Yourself</p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Log Your Day</h1>
      </div>

      <div className="max-w-xl mx-auto px-5 pt-8 space-y-10">
        
        {/* Voice Logger (Magic Option) */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="absolute inset-0 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Magic AI Logging</p>
          <VoiceLogger />
        </div>

        {/* Manual Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className="h-px bg-slate-200 flex-1"></div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Or Log Manually</p>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => setActiveModal('meal')} className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-orange-200 hover:shadow-orange-100 transition-all active:scale-95 group">
              <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Utensils className="w-6 h-6" />
              </div>
              <span className="font-black text-slate-800 tracking-tight">Add Meal</span>
            </button>
            
            <button onClick={() => setActiveModal('workout')} className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-200 hover:shadow-indigo-100 transition-all active:scale-95 group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Dumbbell className="w-6 h-6" />
              </div>
              <span className="font-black text-slate-800 tracking-tight">Workout</span>
            </button>

            <button className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-blue-200 hover:shadow-blue-100 transition-all active:scale-95 group">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GlassWater className="w-6 h-6" />
              </div>
              <span className="font-black text-slate-800 tracking-tight">Water</span>
            </button>

            <button className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-purple-200 hover:shadow-purple-100 transition-all active:scale-95 group">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Moon className="w-6 h-6" />
              </div>
              <span className="font-black text-slate-800 tracking-tight">Sleep</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Premium Modal Overlay ─── */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl transform transition-all animate-in slide-in-from-bottom-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {activeModal === 'meal' ? 'Log Meal' : 'Log Workout'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === 'meal' ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 mb-1 block">Food Name</label>
                  <input type="text" placeholder="e.g. Chicken breast" value={mealName} onChange={e => setMealName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 mb-1 block">Est. Calories</label>
                  <input type="number" placeholder="0" value={calories} onChange={e => setCalories(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 mb-1 block">Workout Name</label>
                  <input type="text" placeholder="e.g. Chest Day" value={workoutName} onChange={e => setWorkoutName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                </div>
              </div>
            )}

            <button onClick={handleManualSave} disabled={isSaving || (activeModal === 'meal' ? !mealName : !workoutName)} className="w-full mt-8 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl py-4 font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50">
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
              Save Entry
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
