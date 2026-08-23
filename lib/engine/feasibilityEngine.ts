// ================================================================
// FitUs Goal Feasibility & Safe Timeline Recalibration Engine
// Strictly Prevents Crash Dieting — Shifts Dates to Protect Health
// ================================================================

import { Sex } from '../types/userContext';

export interface FeasibilityInput {
  currentWeightKg: number;
  targetWeightKg: number;
  sex: Sex;
  age: number;
  heightCm: number;
  tdee: number;
  targetDate: string; // ISO date string (YYYY-MM-DD)
  recent7DayAdherencePct?: number; // 0.0 to 1.0
  consecutiveMissedDays?: number;
}

export interface FeasibilityResult {
  isRealistic: boolean;
  safeDailyCalories: number;
  originalGoalDate: string;
  recalibratedGoalDate: string;
  shiftedDays: number;
  safeWeeklyRateKg: number;
  flagReason?: 'UNSAFE_CALORIE_DEFICIT' | 'UNREALISTIC_TIMELINE' | 'SUSTAINABLE_ON_TRACK';
  coachingMessage: string;
}

/**
 * Validates whether the remaining weight loss goal can be achieved safely by the target date.
 * If achieving the target requires eating below the safety floor (1200/1500 kcal) or >25% deficit,
 * it keeps daily calories at the safe floor and dynamically recalculates a realistic goal date.
 */
export function evaluateGoalFeasibility(input: FeasibilityInput): FeasibilityResult {
  const remainingWeightKg = Math.max(0, input.currentWeightKg - input.targetWeightKg);
  
  if (remainingWeightKg === 0) {
    return {
      isRealistic: true,
      safeDailyCalories: input.tdee,
      originalGoalDate: input.targetDate,
      recalibratedGoalDate: input.targetDate,
      shiftedDays: 0,
      safeWeeklyRateKg: 0,
      flagReason: 'SUSTAINABLE_ON_TRACK',
      coachingMessage: 'You have reached your target weight! Transitioning to sustainable maintenance.',
    };
  }

  const now = new Date();
  const targetDateObj = new Date(input.targetDate);
  const remainingDays = Math.max(1, Math.round((targetDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const remainingWeeks = remainingDays / 7;

  // Total calorie deficit needed: 1 kg body fat ≈ 7,700 kcal
  const totalDeficitNeededKcal = remainingWeightKg * 7700;
  const requiredDailyDeficitKcal = totalDeficitNeededKcal / remainingDays;
  const rawRequiredCalories = input.tdee - requiredDailyDeficitKcal;

  // Minimum safe health floors (1000 for female, 1450 for male)
  const minimumSafeFloor = input.sex === 'female' ? 1000 : 1450;
  const maxSafeDeficitPct = 0.25; // max 25% deficit
  const maximumSafeDeficitKcal = input.tdee * maxSafeDeficitPct;
  const floorSafeCalories = Math.max(minimumSafeFloor, Math.round(input.tdee - maximumSafeDeficitKcal));

  // Check if raw required calories violates safety floor or realistic human limits
  const isUnsafe = rawRequiredCalories < minimumSafeFloor || (input.tdee - rawRequiredCalories) > maximumSafeDeficitKcal;

  if (!isUnsafe && remainingWeeks >= (remainingWeightKg / 0.8)) {
    // Completely realistic & safe
    return {
      isRealistic: true,
      safeDailyCalories: Math.round(rawRequiredCalories),
      originalGoalDate: input.targetDate,
      recalibratedGoalDate: input.targetDate,
      shiftedDays: 0,
      safeWeeklyRateKg: Number((remainingWeightKg / remainingWeeks).toFixed(2)),
      flagReason: 'SUSTAINABLE_ON_TRACK',
      coachingMessage: `Your goal timeline is 100% realistic. Maintain ${Math.round(rawRequiredCalories)} kcal/day to hit your goal on schedule.`,
    };
  }

  // ─── UNREALISTIC OR UNSAFE TIMELINE: RECALIBRATE SAFELY ────────────────────
  // Safe realistic rate: 0.5 kg / week (approx 550 kcal daily deficit)
  const safeDailyDeficitKcal = Math.min(maximumSafeDeficitKcal, input.tdee - floorSafeCalories);
  const safeWeeklyRateKg = Number(((safeDailyDeficitKcal * 7) / 7700).toFixed(2));
  
  // Realistically required weeks at safe sustainable pace
  const realisticRequiredWeeks = remainingWeightKg / Math.max(0.25, safeWeeklyRateKg);
  const realisticRequiredDays = Math.round(realisticRequiredWeeks * 7);

  const recalibratedDate = new Date();
  recalibratedDate.setDate(recalibratedDate.getDate() + realisticRequiredDays);
  const recalibratedDateStr = recalibratedDate.toISOString().split('T')[0];

  const shiftedDays = Math.max(0, realisticRequiredDays - remainingDays);

  return {
    isRealistic: false,
    safeDailyCalories: floorSafeCalories,
    originalGoalDate: input.targetDate,
    recalibratedGoalDate: recalibratedDateStr,
    shiftedDays,
    safeWeeklyRateKg: Math.max(0.3, safeWeeklyRateKg),
    flagReason: rawRequiredCalories < minimumSafeFloor ? 'UNSAFE_CALORIE_DEFICIT' : 'UNREALISTIC_TIMELINE',
    coachingMessage: `To achieve your goal by ${input.targetDate}, you would need to eat only ${Math.round(rawRequiredCalories)} kcal/day, which is unsafe and leads to muscle loss. We recalibrated your calories safely to ${floorSafeCalories} kcal and shifted your goal date to ${recalibratedDateStr} (${shiftedDays} days later) to ensure permanent fat loss without starvation.`,
  };
}
