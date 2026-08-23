'use client';

import { Users, Flame, Trophy, Heart, CheckCircle2, Footprints, Dumbbell } from 'lucide-react';

export default function CouplePage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-rose-400" /> Team FitUs — Shared Couple View
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Separate user profiles & goals, united behavioral accountability. Scale weight is strictly private.
          </p>
        </div>
      </div>

      {/* Behavioral Accountability Banner */}
      <div className="glass-card p-6 space-y-4 bg-gradient-to-r from-rose-500/10 via-slate-900 to-emerald-500/10 border-rose-500/30">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-sm tracking-wide uppercase">
          <Heart className="w-4 h-4 fill-rose-400" /> Weekly Habit Challenge
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          <div className="bg-slate-950/60 p-4 rounded-xl text-center space-y-1">
            <Dumbbell className="w-5 h-5 text-cyan-400 mx-auto" />
            <div className="text-xs text-gray-400">Workouts Completed</div>
            <div className="text-xl font-bold text-white">7 / 8 sessions</div>
            <div className="text-[11px] text-cyan-400 font-medium">87% Target</div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl text-center space-y-1">
            <Footprints className="w-5 h-5 text-lime-400 mx-auto" />
            <div className="text-xs text-gray-400">Combined Steps</div>
            <div className="text-xl font-bold text-white">114,500</div>
            <div className="text-[11px] text-lime-400 font-medium">On Track</div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl text-center space-y-1">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto" />
            <div className="text-xs text-gray-400">On-Plan Meal Days</div>
            <div className="text-xl font-bold text-white">12 / 14 days</div>
            <div className="text-[11px] text-emerald-400 font-medium">85% Consistency</div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl text-center space-y-1">
            <Flame className="w-5 h-5 text-amber-400 mx-auto" />
            <div className="text-xs text-gray-400">Check-in Streak</div>
            <div className="text-xl font-bold text-white">14 Days 🔥</div>
            <div className="text-[11px] text-amber-400 font-medium">Unbroken</div>
          </div>
        </div>
      </div>

      {/* Individual Habit Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User 1: Cyrus */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <h3 className="font-bold text-white text-base">Cyrus</h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              1,850 kcal • 130g Protein
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Workout Goal</span>
              <span className="font-bold text-emerald-400">4 / 4 Complete</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Avg Steps</span>
              <span className="font-bold text-white">9,120 / day</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Protein Adherence</span>
              <span className="font-bold text-cyan-400">96%</span>
            </div>
          </div>
        </div>

        {/* User 2: Girlfriend */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <h3 className="font-bold text-white text-base">Partner</h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400">
              1,450 kcal • 105g Protein
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Workout Goal</span>
              <span className="font-bold text-emerald-400">3 / 4 Complete</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Avg Steps</span>
              <span className="font-bold text-white">8,450 / day</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/5">
              <span className="text-gray-300">Protein Adherence</span>
              <span className="font-bold text-cyan-400">92%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
