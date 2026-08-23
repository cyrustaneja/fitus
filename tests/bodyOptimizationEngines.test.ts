import test from 'node:test';
import assert from 'node:assert';

import { parseBiomarkerNotes, getBiomarkerAdvices } from '../lib/engine/biomarkerEngine';
import { calculateCyclePhase } from '../lib/engine/cycleEngine';
import { evaluateGoalFeasibility } from '../lib/engine/feasibilityEngine';
import { evaluateTwoDayMicroAdaptation } from '../lib/engine/twoDayAdaptiveEngine';

// ─── 1. Biomarker Engine Tests ───────────────────────────────────────────────

test('BiomarkerEngine parses lab notes accurately', () => {
  const notes = 'Recent blood test showed low vit d3 and borderline high fasting sugar, iron is okay.';
  const findings = parseBiomarkerNotes(notes);
  
  assert.strictEqual(findings.length, 3);
  const types = findings.map(f => f.type);
  assert.ok(types.includes('vitamin_d'));
  assert.ok(types.includes('fasting_glucose'));
  assert.ok(types.includes('iron_ferritin'));

  const advices = getBiomarkerAdvices(findings);
  assert.strictEqual(advices.length, 3);
  const vitDAdvice = advices.find(a => a.biomarker === 'vitamin_d');
  assert.ok(vitDAdvice?.lifestyleAction.includes('sunlight'));
});

// ─── 2. Menstrual Cycle Engine Tests ─────────────────────────────────────────

test('MenstrualCycleEngine accurately detects menstrual phase on Day 2', () => {
  const now = new Date();
  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(now.getDate() - 1); // Day 2

  const result = calculateCyclePhase({
    lastPeriodStartDate: twoDaysAgo.toISOString().split('T')[0],
    averageCycleLengthDays: 28,
    averagePeriodDurationDays: 5,
  });

  assert.strictEqual(result.currentPhase, 'menstrual');
  assert.strictEqual(result.workoutModification.recommendedIntensity, 'Low/Recovery');
  assert.ok(result.nutritionModification.focusNutrients.some(n => n.includes('Iron')));
});

test('MenstrualCycleEngine accurately detects follicular high-strength phase on Day 10', () => {
  const now = new Date();
  const tenDaysAgo = new Date(now);
  tenDaysAgo.setDate(now.getDate() - 9); // Day 10

  const result = calculateCyclePhase({
    lastPeriodStartDate: tenDaysAgo.toISOString().split('T')[0],
    averageCycleLengthDays: 28,
  });

  assert.strictEqual(result.currentPhase, 'follicular');
  assert.strictEqual(result.workoutModification.recommendedIntensity, 'Peak/High Strength');
  assert.strictEqual(result.workoutModification.intensityFactor, 1.1);
});

// ─── 3. Feasibility & Anti-Starvation Guardrail Tests ─────────────────────────

test('FeasibilityEngine rejects dangerous starvation calories and safely shifts goal date', () => {
  // Scenario: User wants to lose 10 kg in 10 days (requires -7700 kcal/day deficit, mathematically impossible)
  const now = new Date();
  const tenDaysLater = new Date(now);
  tenDaysLater.setDate(now.getDate() + 10);

  const result = evaluateGoalFeasibility({
    currentWeightKg: 80,
    targetWeightKg: 70,
    sex: 'female',
    age: 28,
    heightCm: 165,
    tdee: 1800,
    targetDate: tenDaysLater.toISOString().split('T')[0],
  });

  assert.strictEqual(result.isRealistic, false);
  // Female safety floor must NEVER drop below 1000 kcal
  assert.ok(result.safeDailyCalories >= 1000);
  assert.strictEqual(result.safeDailyCalories, 1350); // 1800 - 25% max safe deficit
  assert.ok(result.shiftedDays > 0);
  assert.ok(result.coachingMessage.includes('muscle loss'));
});

// ─── 4. Bi-Daily (48h) Adaptive Engine Tests ──────────────────────────────────

test('TwoDayAdaptiveEngine triggers Stress Recovery mode when stress >= 7', () => {
  const result = evaluateTwoDayMicroAdaptation({
    averageSleepHours: 7.5,
    averageStressRating: 8,
    loggingCompletenessPct: 1.0,
    averageCalorieVarianceKcal: 0,
  });

  assert.strictEqual(result.needsAdjustment, true);
  assert.strictEqual(result.adjustmentType, 'STRESS_RECOVERY');
  assert.ok(result.workoutRecommendation.includes('mobility'));
});
