'use client';

import { CyclePhaseDetails } from '@/lib/engine/cycleEngine';
import { Heart, Sparkles, ChevronRight, Info } from 'lucide-react';

interface Props {
  cycleDetails: CyclePhaseDetails;
}

export default function CycleStatsWidget({ cycleDetails }: Props) {
  const {
    currentDayOfCycle,
    phaseName,
    badge,
    periodLengthDays,
    cycleVariationDays,
    cycleLengthDays,
    daysUntilNextPeriod,
    workoutModification,
    nutritionModification,
  } = cycleDetails;

  return (
    <div className="card p-5 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-black text-lg text-slate-800">
              Cycle Statistics
            </h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
              {badge}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Day {currentDayOfCycle} of {cycleLengthDays} · {daysUntilNextPeriod} days to next cycle
          </p>
        </div>

        <span className="text-[11px] font-bold text-slate-400">Monthly</span>
      </div>

      {/* 3 Circular Rings (Directly Matching Reference Screenshot) */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {/* Ring 1: Period Length (Pink) */}
        <div className="flex flex-col items-center space-y-1.5">
          <div className="relative w-18 h-18 md:w-20 md:h-20 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-rose-400"
                strokeDasharray="25, 100"
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading font-black text-xl text-slate-900">{periodLengthDays}</span>
              <span className="text-[9px] font-semibold text-slate-400">days</span>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 leading-tight">Period Length</span>
        </div>

        {/* Ring 2: Cycle Variation (Lime) */}
        <div className="flex flex-col items-center space-y-1.5">
          <div className="relative w-18 h-18 md:w-20 md:h-20 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-lime-500"
                strokeDasharray="65, 100"
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading font-black text-xl text-slate-900">{cycleVariationDays}</span>
              <span className="text-[9px] font-semibold text-slate-400">days</span>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 leading-tight">Cycle Variation</span>
        </div>

        {/* Ring 3: Cycle Length (Purple) */}
        <div className="flex flex-col items-center space-y-1.5">
          <div className="relative w-18 h-18 md:w-20 md:h-20 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-purple-400"
                strokeDasharray="80, 100"
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading font-black text-xl text-slate-900">{cycleLengthDays}</span>
              <span className="text-[9px] font-semibold text-slate-400">days</span>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 leading-tight">Cycle Length</span>
        </div>
      </div>

      {/* Adaptive Phase Coaching Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-1">
          <div className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
            <span>🏋️ Workout Target:</span>
            <span className="text-purple-700 font-semibold">{workoutModification.recommendedIntensity}</span>
          </div>
          <p className="text-[11px] text-purple-800 leading-snug">
            {workoutModification.coachingTip}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1">
          <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <span>🥗 Fuel Focus:</span>
            <span className="text-emerald-700 font-semibold">
              {nutritionModification.calorieBufferKcal > 0 ? `+${nutritionModification.calorieBufferKcal} kcal buffer` : 'Standard Target'}
            </span>
          </div>
          <p className="text-[11px] text-emerald-800 leading-snug">
            {nutritionModification.coachingTip}
          </p>
        </div>
      </div>
    </div>
  );
}
