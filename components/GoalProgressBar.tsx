'use client';

import { GoalDatePrediction } from '@/lib/engine/goalDateCalculator';
import { Target } from 'lucide-react';

interface Props {
  prediction: GoalDatePrediction;
  loggedToday: boolean;
}

export default function GoalProgressBar({ prediction, loggedToday }: Props) {
  const { current_weight_kg, target_weight_kg, remaining_weight_kg, projected_date, weekly_rate_kg, status } = prediction;

  const journeyStartKg = current_weight_kg + (8.3 - remaining_weight_kg);
  const totalToLose = Math.max(1, journeyStartKg - target_weight_kg);
  const alreadyLost = totalToLose - remaining_weight_kg;
  const pct = Math.min(100, Math.max(0, Math.round((alreadyLost / totalToLose) * 100)));

  const statusColor = {
    ON_TRACK: 'var(--primary)',
    AHEAD_OF_SCHEDULE: '#3B82F6',
    BEHIND_SCHEDULE: 'var(--orange-accent)',
    STALLED: '#EF4444',
  }[status];

  const statusLabel = {
    ON_TRACK: 'On Track',
    AHEAD_OF_SCHEDULE: 'Ahead of Schedule 🎉',
    BEHIND_SCHEDULE: 'Slightly Behind',
    STALLED: 'Weight Stalled',
  }[status];

  return (
    <div className="card p-5 space-y-3">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-indigo-50"
          >
            <Target className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <div className="font-heading font-black text-base text-slate-900">
              Goal: {target_weight_kg} kg by {projected_date}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {remaining_weight_kg} kg remaining · -{weekly_rate_kg} kg/week pace
            </div>
          </div>
        </div>
        <span
          className="text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap bg-indigo-50 text-indigo-700 border border-indigo-200/60"
        >
          {statusLabel}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="progress-track" style={{ height: '10px' }}>
          <div
            className="progress-fill-indigo"
            style={{ width: `${Math.max(10, pct)}%`, height: '10px' }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-400 font-semibold">
          <span>{pct}% of journey complete</span>
          <span>{alreadyLost.toFixed(1)} kg lost</span>
        </div>
      </div>

      {/* Daily Logging Nudge */}
      {loggedToday ? (
        <div
          className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium bg-indigo-50 text-indigo-800"
        >
          <span>✅</span>
          <span>Logged today! Your goal date moved closer.</span>
        </div>
      ) : (
        <div
          className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium bg-amber-50 text-amber-900 border border-amber-200/60"
        >
          <span>🎤</span>
          <span>Tap the mic and voice-log today to move the bar forward!</span>
        </div>
      )}
    </div>
  );
}
