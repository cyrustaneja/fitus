import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExerciseLog } from '../lib/engine/workoutParser.ts';

test('parseExerciseLog parses bodyweight pushup logs correctly', () => {
  const result = parseExerciseLog('10 pushups 4 sets');
  
  assert.equal(result.exercise_name, 'Pushups');
  assert.equal(result.total_sets, 4);
  assert.equal(result.reps_per_set, 10);
  assert.equal(result.weight_kg, 0);
  assert.ok(result.next_recommendation.includes('12 pushups'));
});

test('parseExerciseLog parses weighted dumbbell press correctly', () => {
  const result = parseExerciseLog('3 sets of 22.5kg dumbbell press 10 reps');
  
  assert.equal(result.exercise_name, 'Incline Dumbbell Press');
  assert.equal(result.total_sets, 3);
  assert.equal(result.reps_per_set, 10);
  assert.equal(result.weight_kg, 22.5);
  assert.ok(result.next_recommendation.includes('11 reps'));
});
