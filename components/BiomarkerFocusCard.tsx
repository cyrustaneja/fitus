'use client';

import { MicronutrientAdvice } from '@/lib/engine/biomarkerEngine';
import { Sparkles, UtensilsCrossed, Sun, AlertCircle } from 'lucide-react';

interface Props {
  advices: MicronutrientAdvice[];
}

export default function BiomarkerFocusCard({ advices }: Props) {
  if (!advices || advices.length === 0) {
    return (
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="icon-badge text-emerald-600 bg-emerald-50">🩸</div>
            <div>
              <h3 className="font-heading font-black text-base text-slate-800">
                Blood & Biomarker Optimization
              </h3>
              <p className="text-xs text-slate-500">No abnormal lab findings reported</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            Standard Plan
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed bg-[#F4F6FB] p-3 rounded-2xl border border-slate-200">
          Have recent lab reports (Vitamin D, B12, Iron, HbA1c)? Add them in your profile or questionnaire to get personalized micronutrient food swaps!
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="icon-badge text-amber-600 bg-amber-50">🩸</div>
          <div>
            <h2 className="font-heading font-black text-lg text-slate-900">
              Biomarker & Micronutrient Focus
            </h2>
            <p className="text-xs text-slate-500">
              Personalized food & nutrient strategy based on your lab reports
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
          {advices.length} Active Targets
        </span>
      </div>

      <div className="space-y-3">
        {advices.map((advice) => (
          <div
            key={advice.biomarker}
            className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">{advice.title}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {advice.badge}
              </span>
            </div>

            {/* Focus Foods Grid */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">Key Food Swaps to Prioritize:</span>
              <div className="flex flex-wrap gap-1.5">
                {advice.focusFoods.map((food, i) => (
                  <span
                    key={i}
                    className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-xs"
                  >
                    {food}
                  </span>
                ))}
              </div>
            </div>

            {/* Actionable Prompt */}
            <div className="text-xs text-emerald-800 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100/80 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{advice.lifestyleAction}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
