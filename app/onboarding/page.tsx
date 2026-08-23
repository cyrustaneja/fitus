'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { calculateNutritionStrategy, type CalculationInput } from '@/lib/engine/nutritionCalculator';
import { calculateGoalAchievementDate } from '@/lib/engine/goalDateCalculator';
import { parseBiomarkerNotes, getBiomarkerAdvices, type BiomarkerFinding } from '@/lib/engine/biomarkerEngine';
import { calculateCyclePhase, type CyclePhaseDetails } from '@/lib/engine/cycleEngine';
import { evaluateGoalFeasibility, type FeasibilityResult } from '@/lib/engine/feasibilityEngine';
import {
  ChevronRight,
  ChevronLeft,
  Target,
  Sparkles,
  Dumbbell,
  UtensilsCrossed,
  CheckCircle2,
  Calendar,
  Flame,
  Activity,
  Heart,
  Scale,
  ShieldCheck,
  User,
  Droplet,
  FileText,
} from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Cyrus',
    sex: 'male' as 'male' | 'female',
    age: 28,
    height_cm: 175,
    current_weight_kg: 73,
    target_weight_kg: 65,
    pace_rate_kg: 0.5,
    daily_activity_level: 'moderately_active' as 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active',
    diet_type: 'non_veg' as 'vegetarian' | 'non_veg' | 'eggitarian' | 'vegan',
    equipment_mode: 'full_gym' as 'full_gym' | 'dumbbells' | 'bodyweight' | 'travel',
    food_dislikes: '',
    // Female Cycle Tracking (Optional for females)
    track_cycle: true,
    last_period_date: new Date().toISOString().split('T')[0],
    cycle_length_days: 28,
    period_duration_days: 5,
    // Biomarkers & Lab Reports (Optional)
    lab_report_notes: 'Low Vit D3 (14 ng/mL), mild low B12',
  });

  // Calculation Results
  const [computedPlan, setComputedPlan] = useState<{
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    step_target: number;
    projected_date: string;
    total_weeks: number;
    weight_to_lose: number;
    cycleDetails?: CyclePhaseDetails;
    biomarkerAdvices?: ReturnType<typeof getBiomarkerAdvices>;
    feasibility?: FeasibilityResult;
  } | null>(null);

  const calculateAndFinish = async () => {
    const calcInput: CalculationInput = {
      age: Number(formData.age),
      sex: formData.sex,
      height_cm: Number(formData.height_cm),
      current_weight_kg: Number(formData.current_weight_kg),
      target_weight_kg: Number(formData.target_weight_kg),
      daily_activity_level: formData.daily_activity_level,
      deficit_pct: formData.pace_rate_kg === 0.3 ? 0.15 : formData.pace_rate_kg === 0.75 ? 0.25 : 0.20,
    };

    const strategy = calculateNutritionStrategy(calcInput, 'Initial Onboarding Plan');
    const prediction = calculateGoalAchievementDate(
      Number(formData.current_weight_kg),
      Number(formData.target_weight_kg),
      formData.pace_rate_kg
    );

    // Feasibility Check
    const feasibility = evaluateGoalFeasibility({
      currentWeightKg: Number(formData.current_weight_kg),
      targetWeightKg: Number(formData.target_weight_kg),
      sex: formData.sex,
      age: Number(formData.age),
      heightCm: Number(formData.height_cm),
      tdee: Math.round(strategy.calorie_target / (1 - (calcInput.deficit_pct || 0.2))),
      targetDate: prediction.projected_date,
    });

    // Biomarkers Parsing
    const biomarkerFindings = parseBiomarkerNotes(formData.lab_report_notes);
    const biomarkerAdvices = getBiomarkerAdvices(biomarkerFindings);

    // Menstrual Cycle (if female)
    let cycleDetails: CyclePhaseDetails | undefined;
    if (formData.sex === 'female' && formData.track_cycle) {
      cycleDetails = calculateCyclePhase({
        lastPeriodStartDate: formData.last_period_date,
        averageCycleLengthDays: Number(formData.cycle_length_days) || 28,
        averagePeriodDurationDays: Number(formData.period_duration_days) || 5,
      });
    }

    const plan = {
      calories: feasibility.safeDailyCalories,
      protein_g: strategy.protein_target_g,
      carbs_g: strategy.carbs_target_g,
      fat_g: strategy.fat_target_g,
      step_target: strategy.step_target,
      projected_date: feasibility.recalibratedGoalDate,
      total_weeks: prediction.projected_weeks,
      weight_to_lose: Math.max(0, formData.current_weight_kg - formData.target_weight_kg),
      cycleDetails,
      biomarkerAdvices,
      feasibility,
    };

    setComputedPlan(plan);

    // Save profile to Supabase if logged in
    const { supabase } = await import('@/lib/db/supabaseClient');
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      await supabase.from('profiles').update({
        name: formData.name,
        sex: formData.sex,
        age: formData.age,
        height_cm: formData.height_cm,
        current_weight_kg: formData.current_weight_kg,
        target_weight_kg: formData.target_weight_kg,
        calories_target: plan.calories,
        protein_g: plan.protein_g,
        biomarkers: formData.lab_report_notes,
        track_cycle: formData.track_cycle,
        last_period_date: formData.last_period_date,
      }).eq('id', session.user.id);
    }

    setStep(6);
  };

  const handleLaunchDashboard = () => {
    router.push('/');
    router.refresh();
  };

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Progress Header */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>{step < 6 ? `Step ${step} of 5` : 'Plan Calculated! 🎉'}</span>
          <span>{step < 6 ? `${Math.round(((step - 1) / 5) * 100)}% Complete` : '100%'}</span>
        </div>
        <div className="flex gap-1.5 h-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex-1 rounded-full transition-all duration-300"
              style={{
                background:
                  i <= step
                    ? 'var(--green-primary)'
                    : 'rgba(226, 232, 240, 0.9)',
              }}
            />
          ))}
        </div>
      </div>

      {/* ─── STEP 1: Body Metrics ─── */}
      {step === 1 && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="icon-badge bg-emerald-50 text-emerald-600">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-black text-2xl text-slate-800">Your Body Metrics</h1>
              <p className="text-xs text-slate-500">Used for Mifflin-St Jeor scientific BMR formula</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1 text-slate-600">Your Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="Cyrus"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5 text-slate-600">Biological Sex (for metabolic math)</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'male', label: 'Male 👨' },
                  { id: 'female', label: 'Female 👩' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, sex: item.id as 'male' | 'female' })}
                    className={`p-3 rounded-2xl border-2 font-bold text-sm transition-all ${
                      formData.sex === item.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1 text-slate-600">Age</label>
                <input
                  type="number"
                  min={16}
                  max={90}
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1 text-slate-600">Height (cm)</label>
                <input
                  type="number"
                  min={120}
                  max={230}
                  value={formData.height_cm}
                  onChange={(e) => setFormData({ ...formData, height_cm: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1 text-slate-600">Current (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min={35}
                  max={250}
                  value={formData.current_weight_kg}
                  onChange={(e) => setFormData({ ...formData, current_weight_kg: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <button onClick={() => setStep(2)} className="btn-green w-full justify-center py-3.5 mt-2">
            Next: Set Target Goal <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ─── STEP 2: Goal & Pace ─── */}
      {step === 2 && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="icon-badge bg-rose-50 text-rose-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-black text-2xl text-slate-800">Your Goal & Safe Pace</h1>
              <p className="text-xs text-slate-500">Pick how quickly you want to reach your goal safely</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold block mb-1 text-slate-600">Target Goal Weight (kg)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min={35}
                  max={formData.current_weight_kg}
                  value={formData.target_weight_kg}
                  onChange={(e) => setFormData({ ...formData, target_weight_kg: Number(e.target.value) })}
                  className="input-field text-lg font-bold text-emerald-800"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {Math.max(0, formData.current_weight_kg - formData.target_weight_kg).toFixed(1)} kg to lose
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-2 text-slate-600">Weight Loss Pace</label>
              <div className="space-y-2.5">
                {[
                  { rate: 0.3, label: 'Steady & Sustainable', desc: '0.3 kg / week · 15% calorie deficit · Easiest to maintain', badge: 'Recommended' },
                  { rate: 0.5, label: 'Optimal Fat Loss', desc: '0.5 kg / week · 20% deficit · Fast yet preserves muscle', badge: 'Popular' },
                  { rate: 0.75, label: 'Accelerated', desc: '0.75 kg / week · 25% deficit · For fast upcoming milestones', badge: 'High Discipline' },
                ].map((item) => (
                  <button
                    key={item.rate}
                    type="button"
                    onClick={() => setFormData({ ...formData, pace_rate_kg: item.rate })}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${
                      formData.pace_rate_kg === item.rate
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-800">{item.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        formData.pace_rate_kg === item.rate
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-ghost flex-1 justify-center">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button onClick={() => setStep(3)} className="btn-green flex-1 justify-center">
              Next: Lifestyle & Activity <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 3: Lifestyle & Female Cycle / Biomarkers ─── */}
      {step === 3 && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="icon-badge bg-blue-50 text-blue-600">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-black text-2xl text-slate-800">Activity & Female Cycle</h1>
              <p className="text-xs text-slate-500">Tailors daily step targets and hormonal training adjustments</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-2 text-slate-600">Daily Activity Level</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'sedentary', label: 'Desk Job / Sedentary', icon: '💻', desc: '7,500 steps target' },
                  { id: 'lightly_active', label: 'Lightly Active', icon: '🚶', desc: '9,000 steps target' },
                  { id: 'moderately_active', label: 'Moderately Active', icon: '🏃', desc: '10,000 steps target' },
                  { id: 'very_active', label: 'Very Active', icon: '⚡', desc: '12,000 steps target' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, daily_activity_level: item.id as any })}
                    className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                      formData.daily_activity_level === item.id
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <div className="font-bold text-xs text-slate-800">{item.label}</div>
                      <div className="text-[10px] text-slate-400">{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Female Menstrual Cycle Section (Active if Female) */}
            {formData.sex === 'female' && (
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Droplet className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-bold text-purple-950">Menstrual Cycle Syncing</span>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-purple-800 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.track_cycle}
                      onChange={(e) => setFormData({ ...formData, track_cycle: e.target.checked })}
                      className="rounded text-purple-600 focus:ring-purple-500"
                    />
                    <span>Track Phase</span>
                  </label>
                </div>

                {formData.track_cycle && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-[11px] font-semibold block mb-1 text-purple-900">
                        Last Period Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.last_period_date}
                        onChange={(e) => setFormData({ ...formData, last_period_date: e.target.value })}
                        className="input-field bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold block mb-1 text-purple-900">
                        Avg Cycle Length (days)
                      </label>
                      <input
                        type="number"
                        min={21}
                        max={45}
                        value={formData.cycle_length_days}
                        onChange={(e) => setFormData({ ...formData, cycle_length_days: Number(e.target.value) })}
                        className="input-field bg-white text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-ghost flex-1 justify-center">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button onClick={() => setStep(4)} className="btn-green flex-1 justify-center">
              Next: Diet & Lab Reports <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 4: Diet & Lab Reports ─── */}
      {step === 4 && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="icon-badge bg-amber-50 text-amber-600">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-black text-2xl text-slate-800">Diet & Blood Markers</h1>
              <p className="text-xs text-slate-500">We optimize food swaps for your dietary lifestyle and blood test findings</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'vegetarian', label: 'Vegetarian', icon: '🥗', desc: 'Paneer, Dals, Whey' },
                { id: 'non_veg', label: 'Non-Veg', icon: '🍗', desc: 'Chicken, Fish, Eggs' },
                { id: 'eggitarian', label: 'Eggitarian', icon: '🥚', desc: 'Vegetarian + Eggs' },
                { id: 'vegan', label: 'Vegan', icon: '🌱', desc: 'Tofu, Plant Protein' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, diet_type: item.id as any })}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    formData.diet_type === item.id
                      ? 'border-emerald-600 bg-emerald-50/60'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl mb-1 block">{item.icon}</span>
                  <div className="font-bold text-sm text-slate-800">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>

            {/* Blood Reports & Lab Findings Input */}
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-700" />
                <span className="text-xs font-bold text-amber-950">Blood Markers & Lab Reports (Optional)</span>
              </div>
              <p className="text-[11px] text-amber-800">
                Paste any recent lab test notes (e.g. low Vit D, low B12, high sugar, low iron) to get targeted food swaps:
              </p>
              <textarea
                rows={2}
                value={formData.lab_report_notes}
                onChange={(e) => setFormData({ ...formData, lab_report_notes: e.target.value })}
                placeholder="e.g. Low Vitamin D3 (18 ng/mL), borderline high fasting glucose, low iron"
                className="input-field bg-white text-xs resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(3)} className="btn-ghost flex-1 justify-center">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button onClick={() => setStep(5)} className="btn-green flex-1 justify-center">
              Next: Training Setup <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 5: Training Setup ─── */}
      {step === 5 && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="icon-badge bg-purple-50 text-purple-600">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-black text-2xl text-slate-800">Workout & Equipment</h1>
              <p className="text-xs text-slate-500">Pick your default workout mode (you can change this daily)</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              { id: 'full_gym', label: 'Full Gym Access', icon: '🏋️', desc: 'Barbells, dumbbells, cable machines & benches' },
              { id: 'dumbbells', label: 'Dumbbells Only', icon: '🪝', desc: 'Home dumbbells or hotel gym setups' },
              { id: 'bodyweight', label: 'Bodyweight Only', icon: '🧍', desc: 'Zero equipment needed (pushups, squats, lunges)' },
              { id: 'travel', label: 'Frequent Traveler', icon: '✈️', desc: 'Quick circuits + step count priority' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFormData({ ...formData, equipment_mode: item.id as any })}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 ${
                  formData.equipment_mode === item.id
                    ? 'border-emerald-600 bg-emerald-50/60'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-800">{item.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(4)} className="btn-ghost flex-1 justify-center">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={calculateAndFinish}
              className="btn-green flex-1 justify-center py-3.5 shadow-lg shadow-emerald-600/25"
            >
              <Sparkles className="w-4 h-4" /> Calculate My Blueprint 🚀
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 6: The Reveal (Your Custom Blueprint) ─── */}
      {step === 6 && computedPlan && (
        <div className="card p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl shadow-sm">
              🎯
            </div>
            <h1 className="font-heading font-black text-2xl md:text-3xl text-slate-800">
              Your Custom Blueprint is Ready!
            </h1>
            <p className="text-xs text-slate-500">
              100% deterministic calculation based on Mifflin-St Jeor + Biomarkers + Feasibility Guardrails
            </p>
          </div>

          {/* Goal Date Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50 via-purple-50 to-slate-50 border border-indigo-200 text-center space-y-1">
            <div className="text-xs font-bold text-indigo-800 uppercase tracking-wider">
              Projected Goal Achievement Date
            </div>
            <div className="font-heading font-black text-2xl md:text-3xl text-indigo-950">
              {computedPlan.projected_date}
            </div>
            <div className="text-xs text-indigo-700">
              Reach <strong>{formData.target_weight_kg} kg</strong> at a safe, sustainable pace ({computedPlan.weight_to_lose.toFixed(1)} kg total)
            </div>
          </div>

          {/* Core Daily Targets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[#F4F6FB] border border-slate-200 text-center space-y-0.5">
              <div className="text-xs font-bold text-slate-500">Calories</div>
              <div className="font-heading font-black text-2xl text-slate-800">{computedPlan.calories}</div>
              <div className="text-[10px] text-slate-400">kcal / day (Safe Floor)</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F6FB] border border-slate-200 text-center space-y-0.5">
              <div className="text-xs font-bold text-slate-500">Protein</div>
              <div className="font-heading font-black text-2xl text-indigo-600">{computedPlan.protein_g}g</div>
              <div className="text-[10px] text-slate-400">2.0g per kg</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F6FB] border border-slate-200 text-center space-y-0.5">
              <div className="text-xs font-bold text-slate-500">Carbs</div>
              <div className="font-heading font-black text-2xl text-amber-600">{computedPlan.carbs_g}g</div>
              <div className="text-[10px] text-slate-400">energy fuel</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F6FB] border border-slate-200 text-center space-y-0.5">
              <div className="text-xs font-bold text-slate-500">Steps</div>
              <div className="font-heading font-black text-2xl text-blue-600">{computedPlan.step_target.toLocaleString()}</div>
              <div className="text-[10px] text-slate-400">daily goal</div>
            </div>
          </div>

          {/* Active Biomarkers Highlight */}
          {computedPlan.biomarkerAdvices && computedPlan.biomarkerAdvices.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <span>🩸 Blood Marker Swaps Configured:</span>
              </div>
              <div className="space-y-1 text-xs text-amber-900">
                {computedPlan.biomarkerAdvices.map((a) => (
                  <div key={a.biomarker} className="flex items-center gap-1.5">
                    <span>•</span>
                    <strong>{a.title}:</strong>
                    <span>{a.lifestyleAction}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Menstrual Phase Sync Highlight (If Female) */}
          {computedPlan.cycleDetails && (
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/80 space-y-1.5">
              <div className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
                <span>🌸 Menstrual Phase Synced:</span>
                <span className="font-semibold text-purple-800">{computedPlan.cycleDetails.phaseName}</span>
              </div>
              <p className="text-xs text-purple-900 leading-snug">
                Workout Intensity: <strong>{computedPlan.cycleDetails.workoutModification.recommendedIntensity}</strong>. {computedPlan.cycleDetails.workoutModification.coachingTip}
              </p>
            </div>
          )}

          <button
            onClick={handleLaunchDashboard}
            className="btn-green w-full justify-center py-4 text-base shadow-xl shadow-emerald-600/30"
          >
            Lock In My Plan & Open Dashboard →
          </button>
        </div>
      )}
    </div>
  );
}
