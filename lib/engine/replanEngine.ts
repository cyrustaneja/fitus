// ================================================================
// FitUs Deterministic Re-Plan Engine
// Calculates the required deficit to hit a deadline, and enforces
// the Metabolic Safety Guardrail (Max 1000 kcal deficit).
// ================================================================

import { calculateBMR, calculateTDEE, getActivityMultiplier } from './nutritionCalculator';
import { Sex, ActivityLevel, NutritionTarget } from '../types/userContext';

export interface ReplanInput {
  age: number;
  sex: Sex;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  daily_activity_level: ActivityLevel;
  original_goal_date: string; // ISO Date YYYY-MM-DD
  current_date?: Date;
}

export interface ReplanResult {
  new_calorie_target: number;
  new_goal_date: string;
  deadline_extended: boolean;
  required_daily_deficit: number;
  message: string;
  protein_target_g: number;
  fat_target_g: number;
  carbs_target_g: number;
}

export function triggerReplan(input: ReplanInput): ReplanResult {
  const currentDate = input.current_date || new Date();
  const goalDate = new Date(input.original_goal_date);
  
  // Calculate days remaining
  const timeDiff = goalDate.getTime() - currentDate.getTime();
  let daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  if (daysRemaining <= 0) {
    daysRemaining = 1; // Prevent division by zero if date has passed
  }

  const remainingWeightKg = input.current_weight_kg - input.target_weight_kg;
  
  if (remainingWeightKg <= 0) {
    return {
        new_calorie_target: calculateTDEE(calculateBMR(input.age, input.sex, input.height_cm, input.current_weight_kg), input.daily_activity_level),
        new_goal_date: input.original_goal_date,
        deadline_extended: false,
        required_daily_deficit: 0,
        message: "Goal already achieved! Switching to maintenance.",
        protein_target_g: Math.round(input.current_weight_kg * 1.6),
        fat_target_g: 0, // Will be calculated below normally, handled via helper if needed
        carbs_target_g: 0
    };
  }

  // 1 kg of fat = ~7700 kcal
  const totalCalorieDeficitNeeded = remainingWeightKg * 7700;
  let requiredDailyDeficit = Math.round(totalCalorieDeficitNeeded / daysRemaining);

  const bmr = calculateBMR(input.age, input.sex, input.height_cm, input.current_weight_kg);
  const tdee = calculateTDEE(bmr, input.daily_activity_level);

  let deadlineExtended = false;
  let finalGoalDate = goalDate;
  let actualDeficit = requiredDailyDeficit;

  // METABOLIC SAFETY GUARDRAIL
  const MAX_SAFE_DEFICIT = 1000;
  
  if (requiredDailyDeficit > MAX_SAFE_DEFICIT) {
    actualDeficit = MAX_SAFE_DEFICIT;
    deadlineExtended = true;
    
    // Calculate new days required at max safe deficit
    const newDaysNeeded = Math.ceil(totalCalorieDeficitNeeded / actualDeficit);
    finalGoalDate = new Date(currentDate);
    finalGoalDate.setDate(finalGoalDate.getDate() + newDaysNeeded);
  }

  let targetCalories = tdee - actualDeficit;

  // Minimum Health Floor
  const minimumCalorieFloor = input.sex === 'female' ? 1000 : 1450;
  if (targetCalories < minimumCalorieFloor) {
    targetCalories = minimumCalorieFloor;
    actualDeficit = tdee - targetCalories;
    // Re-calculate date based on the floor if it's less than max deficit
    if (actualDeficit < MAX_SAFE_DEFICIT) {
      deadlineExtended = true;
      const newDaysNeeded = Math.ceil(totalCalorieDeficitNeeded / actualDeficit);
      finalGoalDate = new Date(currentDate);
      finalGoalDate.setDate(finalGoalDate.getDate() + newDaysNeeded);
    }
  }

  // Macros
  const proteinTargetG = Math.round(input.current_weight_kg * 1.6);
  const fatCalories = targetCalories * 0.25;
  const fatTargetG = Math.round(fatCalories / 9);
  const proteinCalories = proteinTargetG * 4;
  const remainingCalories = targetCalories - (proteinCalories + fatTargetG * 9);
  const carbsTargetG = Math.max(30, Math.round(remainingCalories / 4));

  let message = "Re-plan successful. We are on track to hit the original deadline.";
  if (deadlineExtended) {
    message = `Metabolic Safety Guardrail triggered! Required deficit was ${requiredDailyDeficit} kcal/day, which is unsafe. Deficit capped at ${actualDeficit} kcal/day. Goal date extended to protect your metabolism.`;
  }

  return {
    new_calorie_target: targetCalories,
    new_goal_date: finalGoalDate.toISOString().split('T')[0],
    deadline_extended: deadlineExtended,
    required_daily_deficit: actualDeficit,
    message,
    protein_target_g: proteinTargetG,
    fat_target_g: fatTargetG,
    carbs_target_g: carbsTargetG
  };
}
