import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGoalAchievementDate } from '../lib/engine/goalDateCalculator.ts';

test('calculateGoalAchievementDate predicts correct target date for 8kg loss at 0.5kg/week', () => {
  const result = calculateGoalAchievementDate(73.0, 65.0, 0.5, 0.85, new Date('2026-08-01'));
  
  // 8kg / 0.5kg/week = 16 weeks = 112 days
  // 2026-08-01 + 112 days = 2026-11-21
  assert.equal(result.remaining_weight_kg, 8.0);
  assert.equal(result.projected_weeks, 16.0);
  assert.equal(result.projected_date, '2026-11-21');
  assert.equal(result.status, 'ON_TRACK');
});

test('calculateGoalAchievementDate updates status to BEHIND_SCHEDULE when adherence drops', () => {
  const result = calculateGoalAchievementDate(73.0, 65.0, 0.5, 0.60, new Date('2026-08-01'));
  
  assert.equal(result.status, 'BEHIND_SCHEDULE');
  assert.ok(result.adherence_impact_days > 7);
});
