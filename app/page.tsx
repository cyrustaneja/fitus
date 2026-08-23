'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { calculateNutritionStrategy, type CalculationInput } from '@/lib/engine/nutritionCalculator';
import { calculateCyclePhase, type CyclePhaseDetails } from '@/lib/engine/cycleEngine';
import { parseBiomarkerNotes, getBiomarkerAdvices, type MicronutrientAdvice } from '@/lib/engine/biomarkerEngine';
import { evaluateGoalFeasibility, type FeasibilityResult } from '@/lib/engine/feasibilityEngine';
import CycleStatsWidget from '@/components/CycleStatsWidget';
import BiomarkerFocusCard from '@/components/BiomarkerFocusCard';
import FeasibilityAlert from '@/components/FeasibilityAlert';
import EquipmentModeSelector from '@/components/EquipmentModeSelector';
import { supabase } from '@/lib/db/supabaseClient';
import {
  Flame,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Bot,
  Calendar,
  Heart,
  Moon,
  Footprints,
  Droplet,
} from 'lucide-react';

const DEFAULT_USER: CalculationInput = {
  sex: 'female',
  age: 28,
  height_cm: 165,
  current_weight_kg: 68,
  target_weight_kg: 60,
  daily_activity_level: 'moderately_active',
};

const DAYS_OF_WEEK = [
  { day: 'S', date: '17', full: 'Sun' },
  { day: 'M', date: '18', full: 'Mon' },
  { day: 'T', date: '19', full: 'Tue' },
  { day: 'W', date: '20', full: 'Wed' },
  { day: 'T', date: '21', full: 'Thu' },
  { day: 'F', date: '22', full: 'Fri', isToday: true },
  { day: 'S', date: '23', full: 'Sat' },
];

const ACTIVITIES = [
  { id: 'run', emoji: '🏃', label: 'Running' },
  { id: 'lift', emoji: '🏋️', label: 'Weights' },
  { id: 'yoga', emoji: '🧘', label: 'Yoga' },
  { id: 'sports', emoji: '🏀', label: 'Sports' },
  { id: 'swim', emoji: '🏊', label: 'Swim' },
  { id: 'cycle', emoji: '🚴', label: 'Cycling' },
  { id: 'walk', emoji: '🚶', label: 'Walking' },
  { id: 'hiit', emoji: '⚡', label: 'HIIT' },
];

export default function DashboardPage() {
  const [selectedDay, setSelectedDay] = useState('22');
  const [equipmentMode, setEquipmentMode] = useState('full_gym');
  const [userName, setUserName] = useState('Sarah');
  const [userSex, setUserSex] = useState<'male' | 'female'>('female');
  const [currentWeight, setCurrentWeight] = useState(68);
  const [targetWeight, setTargetWeight] = useState(60);
  const [cycleDetails, setCycleDetails] = useState<CyclePhaseDetails | null>(null);
  const [biomarkerAdvices, setBiomarkerAdvices] = useState<MicronutrientAdvice[]>([]);
  const [feasibility, setFeasibility] = useState<FeasibilityResult | null>(null);

  const [dailyLog, setDailyLog] = useState<any>(null);
  const router = require('next/navigation').useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // Load custom profile if onboarded
  useEffect(() => {
    async function fetchSession() {
      if (typeof window === 'undefined') return;
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session && session.user) {
        const { data: parsed } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (parsed) {
          if (parsed.name) setUserName(parsed.name);
          if (parsed.sex) setUserSex(parsed.sex);
          if (parsed.current_weight_kg) setCurrentWeight(Number(parsed.current_weight_kg));
          if (parsed.target_weight_kg) setTargetWeight(Number(parsed.target_weight_kg));
          if (parsed.equipment_mode) setEquipmentMode(parsed.equipment_mode);

          // Lab reports
          if (parsed.biomarkers) {
            const findings = parseBiomarkerNotes(parsed.biomarkers);
            setBiomarkerAdvices(getBiomarkerAdvices(findings));
          }

          // Cycle
          if (parsed.sex === 'female' && parsed.track_cycle !== false) {
            const cycle = calculateCyclePhase({
              lastPeriodStartDate: parsed.last_period_date || '2026-08-16',
              averageCycleLengthDays: 28,
              averagePeriodDurationDays: 5,
            });
            setCycleDetails(cycle);
          }
        }

        // Fetch Today's Log
        const todayDate = new Date().toISOString().split('T')[0];
        const { data: logData } = await supabase
          .from('daily_logs')
          .select('*')
          .eq('user_id', session.user.id)
          .eq('log_date', todayDate)
          .single();
        
        if (logData) {
          setDailyLog(logData);
        }
        setIsLoading(false);
      } else {
        // Redirect to login if not authenticated
        router.push('/login');
      }
    }
    fetchSession();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC]">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-2xl animate-spin">🌀</span>
          </div>
          <p className="text-sm font-semibold text-slate-400">Loading your coach...</p>
        </div>
      </div>
    );
  }

  const targets = calculateNutritionStrategy({
    ...DEFAULT_USER,
    sex: userSex,
    current_weight_kg: currentWeight,
    target_weight_kg: targetWeight,
  });

  const caloriesConsumed = dailyLog?.calories_consumed || 0;
  const proteinConsumed = dailyLog?.protein_consumed || 0;
  const stepsCount = dailyLog?.steps_count || 0;
  const sleepHours = dailyLog?.sleep_hours || 0;
  const stressRating = dailyLog?.stress_level || '--';

  const totalToLose = Math.max(1, 75 - targetWeight);
  const currentLost = Math.max(0, 75 - currentWeight);
  const goalProgressPct = Math.min(100, Math.round((currentLost / totalToLose) * 100));

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* ─── Top Header & Greeting ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Friday, August 22, 2026
          </p>
          <h1 className="font-heading font-black text-2xl md:text-3xl text-slate-900">
            Good morning, {userName} 👋
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-indigo-500 transition-all shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Customize Goal Plan</span>
          </Link>

          <div className="px-3.5 py-2 rounded-2xl bg-indigo-50 border border-indigo-200/60 text-xs font-bold text-indigo-700 flex items-center gap-1 shadow-sm">
            <Flame className="w-4 h-4 text-indigo-600 fill-indigo-600" />
            <span>14 Day Streak</span>
          </div>
        </div>
      </div>

      {/* ─── Feasibility Notification (Anti-Starvation Floor Active) ─── */}
      {feasibility && <FeasibilityAlert feasibility={feasibility} />}

      {/* ─── Section: 4 Stat Widgets (Directly from Reference UI) ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Widget 1: Calories Burnt */}
        <div className="card-widget">
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold text-slate-600">Calories Eaten</span>
            <div className="icon-badge text-orange-500 bg-orange-50/80">🔥</div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="font-heading font-black text-2xl md:text-3xl text-slate-900">
                {(caloriesConsumed / 1000).toFixed(1)}k
              </span>
              <span className="text-xs font-semibold text-slate-400">/ {targets.calorie_target} kcal</span>
            </div>
            <div className="text-[11px] text-indigo-700 font-bold mt-0.5">
              {Math.max(0, targets.calorie_target - caloriesConsumed)} kcal remaining
            </div>
          </div>
        </div>

        {/* Widget 2: Distance / Steps */}
        <div className="card-widget">
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold text-slate-600">Daily Steps</span>
            <div className="icon-badge text-blue-500 bg-blue-50/80">🏃</div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="font-heading font-black text-2xl md:text-3xl text-slate-900">
                {(stepsCount / 1000).toFixed(1)}k
              </span>
              <span className="text-xs font-semibold text-slate-400">/ 10k steps</span>
            </div>
            <div className="text-[11px] text-blue-700 font-semibold mt-0.5">
              ~{(stepsCount * 0.00075).toFixed(1)} km covered today
            </div>
          </div>
        </div>

        {/* Widget 3: Total Sleep */}
        <div className="card-widget">
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold text-slate-600">Sleep Duration</span>
            <div className="icon-badge text-indigo-500 bg-indigo-50/80">🛏️</div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="font-heading font-black text-2xl md:text-3xl text-slate-900">
                {sleepHours}
              </span>
              <span className="text-xs font-semibold text-slate-400">hours</span>
            </div>
            <div className="text-[11px] text-indigo-700 font-semibold mt-0.5">
              Optimal recovery score (88%)
            </div>
          </div>
        </div>

        {/* Widget 4: Resting Stress / Heart */}
        <div className="card-widget">
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold text-slate-600">Daily Stress</span>
            <div className="icon-badge text-rose-500 bg-rose-50/80">💓</div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="font-heading font-black text-2xl md:text-3xl text-slate-900">
                {stressRating}
              </span>
              <span className="text-xs font-semibold text-slate-400">/ 10</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Low stress · Full training mode
            </div>
          </div>
        </div>
      </div>

      {/* ─── Middle Row: Calendar Strip & Cycle Statistics (Reference UI) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Col (7 cols): Week Calendar & Goal Progress */}
        <div className="lg:col-span-7 space-y-4">
          {/* Week Calendar Strip (Matching Reference UI) */}
          <div className="card p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-black text-lg text-slate-800">
                August 2026
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous week"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next week"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Day Pills */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {DAYS_OF_WEEK.map((item) => {
                const isSelected = selectedDay === item.date;
                return (
                  <button
                    key={item.date}
                    onClick={() => setSelectedDay(item.date)}
                    className={`py-3 px-1 rounded-2xl flex flex-col items-center gap-1 transition-all ${
                      isSelected
                        ? 'bg-purple-100/90 text-purple-900 border-2 border-purple-300 shadow-sm font-bold'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-slate-400">{item.day}</span>
                    <span className="font-heading font-black text-base md:text-lg">{item.date}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal Milestone Card */}
          <div className="card p-5 md:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black">
                  🎯
                </div>
                <div>
                  <h3 className="font-heading font-black text-base text-slate-900">
                    Goal: {targetWeight} kg Milestone
                  </h3>
                  <p className="text-xs text-slate-500">
                    {Math.max(0, currentWeight - targetWeight).toFixed(1)} kg remaining · Projected date on track
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                On Pace ✨
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="progress-track" style={{ height: '10px' }}>
                <div
                  className="progress-fill-indigo"
                  style={{ width: `${Math.max(10, goalProgressPct)}%`, height: '10px' }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>{currentWeight} kg current</span>
                <span>{targetWeight} kg target</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col (5 cols): Cycle Statistics Rings (Matching Reference UI) */}
        <div className="lg:col-span-5">
          {cycleDetails ? (
            <CycleStatsWidget cycleDetails={cycleDetails} />
          ) : (
            <div className="card p-5 md:p-6 space-y-4 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading font-black text-lg text-slate-800">
                    Target Compliance
                  </h2>
                  <span className="text-xs font-bold text-slate-400">Today</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="flex flex-col items-center space-y-1">
                    <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-heading font-black text-lg border-2 border-rose-200">
                      78%
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">Calorie Deficit</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <div className="w-16 h-16 rounded-full bg-lime-50 text-lime-700 flex items-center justify-center font-heading font-black text-lg border-2 border-lime-300">
                      {proteinConsumed}g
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">Protein Target</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center font-heading font-black text-lg border-2 border-purple-200">
                      14
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">Streak Days</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900 flex items-center gap-2">
                <span className="text-base">🎤</span>
                <span>Tap the floating green mic anytime to voice-log today's food & workout!</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Biomarker & Micronutrient Focus Card ─── */}
      <BiomarkerFocusCard advices={biomarkerAdvices} />

      {/* ─── Bottom Row: Activities Grid & Coach Profile ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left (6 cols): Quick Activity Selector */}
        <div className="lg:col-span-6 card p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-black text-lg text-slate-800">
              Quick Log Activity
            </h2>
            <span className="text-xs text-slate-400">1-Tap Start</span>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {ACTIVITIES.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => alert(`Starting log for ${act.label}! Tap the mic 🎤 to log sets & reps.`)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-emerald-50 hover:border-emerald-400 transition-all group"
              >
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">{act.emoji}</span>
                <span className="text-[11px] font-bold text-slate-700">{act.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right (6 cols): Coach Joshua Profile Card */}
        <div className="lg:col-span-6 card p-5 md:p-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center text-xl font-bold shadow-sm">
                🏋️‍♂️
              </div>
              <div>
                <h3 className="font-heading font-black text-lg text-slate-900">
                  Coach Joshua Thompson
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  AI Lead Transformation Coach · FitUs Pro
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-[#F4F6FB] p-3.5 rounded-2xl border border-slate-200">
              {cycleDetails?.currentPhase === 'menstrual'
                ? `"You're on Day ${cycleDetails.currentDayOfCycle} of your cycle, ${userName}. Estrogen is low, so we shifted your training to gentle mobility and light dumbbell work. Don't stress scale fluctuations — focus on hydration and iron-rich foods today!"`
                : `"Great consistency on your protein intake this week, ${userName}! Your hormonal recovery score is high. Focus on progressive overload on your main compound push movements today."`}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
            <Link
              href="/coach"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <Bot className="w-4 h-4 text-emerald-600" /> Chat with Coach Joshua →
            </Link>
            <span className="text-[10px] text-slate-400">Online & Context Aware</span>
          </div>
        </div>
      </div>

      {/* Equipment Mode Switcher */}
      <EquipmentModeSelector active={equipmentMode} onChange={setEquipmentMode} />
    </div>
  );
}
