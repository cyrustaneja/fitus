// ================================================================
// FitUs Deterministic Strategy & Nutrition Calculation Engine
// NO LLM GUESSWORK — 100% Deterministic Formulas & Safety Floors
// ================================================================

import { Sex, ActivityLevel, UserProfile, NutritionTarget } from '../types/userContext';

export interface CalculationInput {
  age: number;
  sex: Sex;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  daily_activity_level: ActivityLevel;
  deficit_pct?: number; // Default 20%
}

/**
 * Calculates Basal Metabolic Rate (BMR) using Mifflin-St Jeor Equation
 */
export function calculateBMR(age: number, sex: Sex, height_cm: number, weight_kg: number): number {
  const base = 10 * weight_kg + 6.25 * height_cm - 5 * age;
  return sex === 'male' ? Math.round(base + 5) : Math.round(base - 161);
}

/**
 * Maps activity level to TDEE multiplier
 */
export function getActivityMultiplier(level: ActivityLevel): number {
  switch (level) {
    case 'sedentary':
      return 1.2;
    case 'lightly_active':
      return 1.375;
    case 'moderately_active':
      return 1.55;
    case 'very_active':
      return 1.725;
    default:
      return 1.2;
  }
}

/**
 * Calculates Total Daily Energy Expenditure (TDEE)
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * getActivityMultiplier(activityLevel));
}

/**
 * Calculates Deterministic Nutrition Strategy with Safety Guardrails
 */
export function calculateNutritionStrategy(
  input: CalculationInput,
  reason: string = 'Initial Strategy Setup'
): Omit<NutritionTarget, 'user_id'> {
  const bmr = calculateBMR(input.age, input.sex, input.height_cm, input.current_weight_kg);
  const tdee = calculateTDEE(bmr, input.daily_activity_level);

  // Default deficit is 20%
  const deficitPct = input.deficit_pct ?? 0.20;
  let targetCalories = Math.round(tdee * (1 - deficitPct));

  // Enforce Health & Safety Floor (Women: 1000 kcal, Men: 1450 kcal)
  const minimumCalorieFloor = input.sex === 'female' ? 1000 : 1450;
  if (targetCalories < minimumCalorieFloor) {
    targetCalories = minimumCalorieFloor;
  }

  // Protein Target: 1.6g per kg of current body weight (scientifically optimal)
  const proteinTargetG = Math.round(input.current_weight_kg * 1.6);

  // Fat Target: ~25% of total calories (9 kcal per gram)
  const fatCalories = targetCalories * 0.25;
  const fatTargetG = Math.round(fatCalories / 9);

  // Carbohydrate Target: Remaining calories (4 kcal per gram)
  const proteinCalories = proteinTargetG * 4;
  const remainingCalories = targetCalories - (proteinCalories + fatTargetG * 9);
  const carbsTargetG = Math.max(30, Math.round(remainingCalories / 4));

  // Step Target based on activity level
  let stepTarget = 8000;
  if (input.daily_activity_level === 'sedentary') stepTarget = 7500;
  if (input.daily_activity_level === 'lightly_active') stepTarget = 9000;
  if (input.daily_activity_level === 'moderately_active') stepTarget = 10000;
  if (input.daily_activity_level === 'very_active') stepTarget = 12000;

  return {
    calorie_target: targetCalories,
    protein_target_g: proteinTargetG,
    fat_target_g: fatTargetG,
    carbs_target_g: carbsTargetG,
    step_target: stepTarget,
    calculation_method: 'Mifflin-St Jeor (Deterministic)',
    reason_for_change: reason,
  };
}
