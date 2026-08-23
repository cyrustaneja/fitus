// ================================================================
// FitUs Natural Workout Logging & Progressive Overload Engine
// Parses casual exercise inputs and manages progressive overload memory.
// ================================================================

import { ExerciseLog } from '../types/userContext';

export interface ParsedExerciseInput {
  exercise_name: string;
  total_sets: number;
  reps_per_set: number;
  weight_kg: number; // 0 for bodyweight exercises like pushups
  next_recommendation: string;
}

/**
 * Parses natural language exercise logs (e.g. "Did 10 pushups 4 sets" or "3 sets of 22.5kg DB Press 10 reps")
 */
export function parseExerciseLog(input: string): ParsedExerciseInput {
  const text = input.trim().toLowerCase();
  
  // Default values
  let exerciseName = 'Pushups';
  let sets = 4;
  let reps = 10;
  let weight = 0;

  // Extract exercise name
  if (text.includes('pushup') || text.includes('push up') || text.includes('push-up')) {
    exerciseName = 'Pushups';
  } else if (text.includes('bench') || text.includes('press')) {
    exerciseName = 'Incline Dumbbell Press';
  } else if (text.includes('squat')) {
    exerciseName = 'Barbell Squats';
  } else if (text.includes('pulldown') || text.includes('lat')) {
    exerciseName = 'Lat Pulldowns';
  } else {
    exerciseName = text.split(' ')[0] || 'Custom Exercise';
  }

  // Extract sets (e.g., "4 sets", "4x")
  const setMatch = text.match(/(\d+)\s*(sets|x)/i);
  if (setMatch) {
    sets = parseInt(setMatch[1], 10);
  }

  // Extract reps (e.g., "10 reps", "10 pushups", "x 10")
  const repMatch = text.match(/(\d+)\s*(reps|pushups|rep)/i);
  if (repMatch) {
    reps = parseInt(repMatch[1], 10);
  }

  // Extract weight (e.g., "22.5kg", "20 kg")
  const weightMatch = text.match(/(\d+(?:\.\d+)?)\s*(kg|lbs)/i);
  if (weightMatch) {
    weight = parseFloat(weightMatch[1]);
  }

  // Calculate Progressive Overload Recommendation for Next Session
  let nextRec = '';
  if (weight > 0) {
    nextRec = `Target next time: ${weight} kg for ${sets} sets of ${reps + 1} reps (or increase to ${(weight + 2.5).toFixed(1)} kg).`;
  } else {
    nextRec = `Target next time: ${sets} sets of ${reps + 2} ${exerciseName.toLowerCase()} (Progressive Volume).`;
  }

  return {
    exercise_name: exerciseName,
    total_sets: sets,
    reps_per_set: reps,
    weight_kg: weight,
    next_recommendation: nextRec,
  };
}
