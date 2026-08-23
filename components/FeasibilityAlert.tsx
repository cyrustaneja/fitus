'use client';

import { FeasibilityResult } from '@/lib/engine/feasibilityEngine';
import { ShieldCheck, Calendar, ArrowRight } from 'lucide-react';

interface Props {
  feasibility: FeasibilityResult;
}

export default function FeasibilityAlert({ feasibility }: Props) {
  if (feasibility.isRealistic && feasibility.shiftedDays === 0) {
    return null;
  }

  return (
    <div className="card p-4 md:p-5 bg-gradient-to-r from-teal-50/90 via-emerald-50/80 to-blue-50/90 border border-emerald-200/80 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
            🛡️
          </div>
          <div>
            <h3 className="font-heading font-black text-sm text-emerald-950">
              Realistic Goal Feasibility Guardrail Active
            </h3>
            <p className="text-[11px] text-emerald-800 font-medium">
              Crash dieting prevented · Calories kept safe at {feasibility.safeDailyCalories} kcal/day
            </p>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
          Safe Recalibration
        </span>
      </div>

      <div className="p-3 rounded-xl bg-white/80 border border-emerald-100 text-xs text-slate-700 leading-relaxed">
        {feasibility.coachingMessage}
      </div>

      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 pt-0.5">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
          <span>New Target Date: {feasibility.recalibratedGoalDate}</span>
        </div>
        <span>+{feasibility.shiftedDays} safe pacing days</span>
      </div>
    </div>
  );
}
