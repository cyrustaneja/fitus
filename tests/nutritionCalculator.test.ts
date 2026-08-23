import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBMR,
  getActivityMultiplier,
  calculateTDEE,
  calculateNutritionStrategy,
} from '../lib/engine/nutritionCalculator.ts';

test('calculateBMR calculates correct BMR for male', () => {
  // Male: 25 yrs, 180cm, 80kg
  // Base = 10(80) + 6.25(180) - 5(25) + 5 = 800 + 1125 - 125 + 5 = 1805
  const bmr = calculateBMR(25, 'male', 180, 80);
  assert.equal(bmr, 1805);
});

test('calculateBMR calculates correct BMR for female', () => {
  // Female: 25 yrs, 165cm, 60kg
  // Base = 10(60) + 6.25(165) - 5(25) - 161 = 600 + 1031.25 - 125 - 161 = 1345.25 -> 1345
  const bmr = calculateBMR(25, 'female', 165, 60);
  assert.equal(bmr, 1345);
});

test('calculateTDEE applies activity multipliers correctly', () => {
  assert.equal(getActivityMultiplier('sedentary'), 1.2);
  assert.equal(getActivityMultiplier('lightly_active'), 1.375);
  assert.equal(calculateTDEE(1800, 'sedentary'), 2160);
});

test('calculateNutritionStrategy enforces safety floor for female', () => {
  // Very low weight female that might calculate below 1000 kcal
  const strategy = calculateNutritionStrategy({
    age: 30,
    sex: 'female',
    height_cm: 145,
    current_weight_kg: 38,
    target_weight_kg: 36,
    daily_activity_level: 'sedentary',
  });

  // BMR = 10(38) + 6.25(145) - 5(30) - 161 = 380 + 906.25 - 150 - 161 = 975
  // TDEE = 975 * 1.2 = 1170 -> 20% deficit = 936 kcal -> Should trigger 1000 kcal floor!
  assert.equal(strategy.calorie_target, 1000);
});

test('calculateNutritionStrategy outputs balanced macros for male', () => {
  const strategy = calculateNutritionStrategy({
    age: 28,
    sex: 'male',
    height_cm: 175,
    current_weight_kg: 75,
    target_weight_kg: 68,
    daily_activity_level: 'lightly_active',
  });

  // Protein = 75 * 2 = 150g
  assert.equal(strategy.protein_target_g, 150);
  assert.ok(strategy.calorie_target >= 1450);
  assert.ok(strategy.carbs_target_g > 30);
  assert.ok(strategy.fat_target_g > 20);
});
