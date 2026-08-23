// ================================================================
// FitUs Bi-Daily (48-Hour) Micro-Adaptive Engine
// Evaluates 2-Day Trends & Triggers Context-Aware Plan Tweaks
// ================================================================

import { CyclePhaseDetails } from './cycleEngine';

export interface Recent48HourContext {
  averageSleepHours: number;
  averageStressRating: number; // 1 to 10
  loggingCompletenessPct: number; // 0.0 to 1.0
  averageCalorieVarianceKcal: number; // +300 (over) or -200 (under)
  activeCyclePhase?: CyclePhaseDetails;
}

export interface MicroAdaptationResult {
  needsAdjustment: boolean;
  adjustmentType: 'STRESS_RECOVERY' | 'SLEEP_BOOST' | 'CYCLE_PHASE_SHIFT' | 'GENTLE_REBALANCE' | 'NONE';
  workoutRecommendation: string;
  nutritionRecommendation: string;
  transparencyBadge: string;
  rationale: string;
}

/**
 * Analyzes the last 48 hours of user context to emit zero-hallucination micro-adjustments
 */
export function evaluateTwoDayMicroAdaptation(context: Recent48HourContext): MicroAdaptationResult {
  // 1. High Stress Condition (Stress >= 7 / 10)
  if (context.averageStressRating >= 7) {
    return {
      needsAdjustment: true,
      adjustmentType: 'STRESS_RECOVERY',
      workoutRecommendation: 'Switch to lower intensity mobility or Zone-2 brisk walking for next 48h.',
      nutritionRecommendation: 'Increase hydration (+500ml) and magnesium-rich foods (dark chocolate, spinach, nuts).',
      transparencyBadge: '🧘 High Stress Recovery Mode',
      rationale: 'Elevated cortisol impairs muscle recovery and increases fluid retention. Lowering training strain prevents fatigue burnout.',
    };
  }

  // 2. Sleep Deprivation Condition (Sleep < 6.0 hours)
  if (context.averageSleepHours > 0 && context.averageSleepHours < 6.0) {
    return {
      needsAdjustment: true,
      adjustmentType: 'SLEEP_BOOST',
      workoutRecommendation: 'Reduce heavy compound sets by 1 set per exercise. Avoid high-stress 1RM lifts.',
      nutritionRecommendation: 'Prioritize high-satiety volume foods (boiled potatoes, vegetables) to prevent ghrelin-induced hunger spikes.',
      transparencyBadge: '🛏️ Sleep Recovery Buffer',
      rationale: 'Poor sleep elevates ghrelin (hunger hormone) by ~20%. Extra protein and high-fiber satiety foods will keep cravings regulated.',
    };
  }

  // 3. Menstrual Phase Onset
  if (context.activeCyclePhase?.currentPhase === 'menstrual' && context.activeCyclePhase.currentDayOfCycle <= 3) {
    return {
      needsAdjustment: true,
      adjustmentType: 'CYCLE_PHASE_SHIFT',
      workoutRecommendation: 'Light mobility, dumbbell upper body, and gentle walking. Avoid heavy axial loading on lower back.',
      nutritionRecommendation: 'Replenish iron (spinach, beetroot, lentils) with Vitamin C. Warm comforting herbal teas.',
      transparencyBadge: '🌸 Period Day 1–3 Gentle Plan',
      rationale: 'Hormone levels are at baseline. Lower mechanical stress alleviates cramping and supports natural recovery.',
    };
  }

  // 4. Over-Calorie Buffer Rebalance (>350 kcal over for 2 days)
  if (context.averageCalorieVarianceKcal > 350) {
    return {
      needsAdjustment: true,
      adjustmentType: 'GENTLE_REBALANCE',
      workoutRecommendation: 'Add an extra 1,500 daily steps (brisk 15m post-dinner walk). Keep strength workouts steady.',
      nutritionRecommendation: 'Focus on High-Satiety Day Type meals. DO NOT fast or skip meals.',
      transparencyBadge: '⚖️ Satiety Rebalance',
      rationale: 'Gently increasing non-exercise activity (NEAT) restores energy balance without triggering restrictive starvation cycles.',
    };
  }

  // Standard On-Plan Mode
  return {
    needsAdjustment: false,
    adjustmentType: 'NONE',
    workoutRecommendation: 'Execute standard progressive overload workout as planned.',
    nutritionRecommendation: 'Maintain standard target macronutrients.',
    transparencyBadge: '✅ On Track · Full Momentum',
    rationale: 'Your 48-hour recovery and adherence metrics are within optimal ranges.',
  };
}
