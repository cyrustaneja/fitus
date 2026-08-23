'use client';

import { TrendingDown, Dumbbell, Flame, Scale } from 'lucide-react';

// ─── Placeholder chart data ───────────────────────────────────────────────────

const WEIGHT_DATA = [
  { week: 'Wk 1', kg: 75.2 },
  { week: 'Wk 2', kg: 74.8 },
  { week: 'Wk 3', kg: 74.2 },
  { week: 'Wk 4', kg: 73.5 },
  { week: 'Wk 5', kg: 73.0 },
];

const STREAK_DATA = [true, true, false, true, true, true, true]; // last 7 days

// ─── Mini Bar Chart ───────────────────────────────────────────────────────────

function MiniBarChart({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values);
  return (
    <div className="flex items-end gap-1 h-12">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-sm transition-all duration-300"
          style={{ height: `${Math.round((v / max) * 100)}%`, background: color, opacity: 0.85 + i * 0.03 }}
        />
      ))}
    </div>
  );
}

// ─── Progress Page ────────────────────────────────────────────────────────────

export default function ProgressPage() {
  const weightChange = WEIGHT_DATA[WEIGHT_DATA.length - 1].kg - WEIGHT_DATA[0].kg;
  const calData = [1650, 1780, 1420, 1810, 1550, 1690, 1420];

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Header */}
      <div>
        <h1 className="font-heading font-black text-2xl" style={{ color: 'var(--text-primary)' }}>
          Your Progress
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Last 4 weeks · Auto-updated from your logs
        </p>
      </div>

      {/* Key Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card p-4 space-y-1">
          <div className="flex items-center gap-1.5">
            <Scale className="w-4 h-4" style={{ color: 'var(--green-primary)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Weight Lost</span>
          </div>
          <div className="font-heading font-black text-2xl" style={{ color: 'var(--green-primary)' }}>
            {Math.abs(weightChange).toFixed(1)} kg
          </div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>in 5 weeks</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4" style={{ color: 'var(--orange-accent)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Streak</span>
          </div>
          <div className="font-heading font-black text-2xl" style={{ color: 'var(--orange-accent)' }}>14 days</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Best: 21 days</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center gap-1.5">
            <Dumbbell className="w-4 h-4" style={{ color: '#8B5CF6' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Workouts</span>
          </div>
          <div className="font-heading font-black text-2xl" style={{ color: '#8B5CF6' }}>18</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>this month</div>
        </div>

        <div className="card p-4 space-y-1">
          <div className="flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4" style={{ color: '#3B82F6' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Avg Deficit</span>
          </div>
          <div className="font-heading font-black text-2xl" style={{ color: '#3B82F6' }}>380 kcal</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>per day</div>
        </div>
      </div>

      {/* Weight Trend Card */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            Weight Trend
          </h2>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: 'var(--green-light)', color: 'var(--green-primary)' }}
          >
            −{Math.abs(weightChange).toFixed(1)} kg ↓
          </span>
        </div>

        {/* SVG Line Chart */}
        <div className="relative h-32">
          <svg viewBox="0 0 300 100" className="w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#059652" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#059652" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Area fill */}
            <path
              d={`M0,${(75.2 - 72) * 33.3} ${WEIGHT_DATA.map((d, i) => `L${i * 75},${(d.kg - 72) * 33.3}`).join(' ')} L300,100 L0,100 Z`}
              fill="url(#weightGrad)"
            />
            {/* Line */}
            <polyline
              points={WEIGHT_DATA.map((d, i) => `${i * 75},${(d.kg - 72) * 33.3}`).join(' ')}
              fill="none"
              stroke="#059652"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Dots */}
            {WEIGHT_DATA.map((d, i) => (
              <circle key={i} cx={i * 75} cy={(d.kg - 72) * 33.3} r="4" fill="white" stroke="#059652" strokeWidth="2" />
            ))}
          </svg>
        </div>

        {/* X labels */}
        <div className="flex justify-between">
          {WEIGHT_DATA.map((d) => (
            <div key={d.week} className="text-center">
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>{d.week}</div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{d.kg}kg</div>
            </div>
          ))}
        </div>
      </div>

      {/* Calorie Bar Chart */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            Daily Calories (Last 7 Days)
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Target: 1,800</span>
        </div>
        <MiniBarChart values={calData} color="var(--green-primary)" />
        <div className="flex justify-between">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
            <div key={d} className="text-center flex-1">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{d}</div>
              <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {calData[i]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Logging Streak */}
      <div className="card p-5 space-y-3">
        <h2 className="font-heading font-bold text-base" style={{ color: 'var(--text-primary)' }}>
          This Week's Logging Streak
        </h2>
        <div className="flex gap-2">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className="w-full aspect-square rounded-xl flex items-center justify-center text-sm font-bold"
                style={STREAK_DATA[i] ? {
                  background: 'var(--green-primary)',
                  color: 'white',
                } : {
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                {STREAK_DATA[i] ? '✓' : day}
              </div>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{day}</span>
            </div>
          ))}
        </div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          6/7 days logged this week 🔥
        </p>
      </div>
    </div>
  );
}
