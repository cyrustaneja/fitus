// ================================================================
// FitUs Unified User Context DTO & Shared Types
// All 8 Agents read and write structured context defined here.
// ================================================================

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
export type DietType = 'vegetarian' | 'non_vegetarian' | 'eggitarian' | 'vegan' | 'keto';
export type CookingAbility = 'none' | 'basic' | 'intermediate' | 'advanced';

export interface UserProfile {
  id: string;
  email?: string;
  full_name?: string;
  age: number;
  sex: Sex;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  waist_cm?: number;
  body_fat_pct?: number;
  occupation?: string;
  daily_activity_level: ActivityLevel;
  avg_steps_target: number;
  sleep_schedule?: string;
  cooking_ability: CookingAbility;
  diet_type: DietType;
  allows_eggs: boolean;
  allows_dairy: boolean;
  uses_protein_powder: boolean;
  disliked_foods: string[];
  favorite_foods: string[];
  allergies: string[];
  behavioral_triggers: string[];
  created_at?: string;
  updated_at?: string;
}

export interface NutritionTarget {
  id?: string;
  user_id: string;
  calorie_target: number;
  protein_target_g: number;
  fat_target_g: number;
  carbs_target_g: number;
  step_target: number;
  calculation_method: string;
  reason_for_change: string;
  created_at?: string;
}

export interface MealItem {
  food_name: string;
  quantity: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  notes?: string;
}

export interface MealPlanDay {
  id?: string;
  user_id: string;
  day_type: string; // e.g., 'veg_protein_powder', 'non_veg', 'high_satiety', 'travel'
  meals: {
    meal_name: string;
    target_time?: string;
    items: MealItem[];
    substitutions?: Record<string, string>;
  }[];
  is_active: boolean;
  created_at?: string;
}

export interface MealLog {
  id?: string;
  user_id: string;
  meal_name?: string;
  logged_text: string;
  parsed_foods: MealItem[];
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  confidence_score: number;
  logged_at?: string;
}

export interface ExerciseSetLog {
  set_number: number;
  target_reps: number;
  actual_reps: number;
  weight_kg: number;
  rir?: number; // Reps in Reserve
}

export interface ExerciseLog {
  exercise_name: string;
  sets: ExerciseSetLog[];
  notes?: string;
}

export interface WorkoutSession {
  id?: string;
  user_id: string;
  workout_plan_id?: string;
  workout_name: string;
  completed_at: string;
  logs: ExerciseLog[];
  notes?: string;
}

export interface DailyCheckin {
  id?: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  weight_kg?: number;
  waist_cm?: number;
  steps?: number;
  sleep_hours?: number;
  hunger_rating?: number; // 1-10
  energy_rating?: number; // 1-10
  notes?: string;
}

export interface MonitoringEvent {
  id?: string;
  user_id: string;
  event_type: 'MISSING_LOG' | 'CALORIE_OVER' | 'WEIGHT_PLATEAU' | 'RAPID_WEIGHT_CHANGE' | 'STREAK_MILESTONE';
  severity: 'info' | 'warning' | 'critical' | 'celebration';
  event_payload: Record<string, any>;
  intervened: boolean;
  created_at?: string;
}

export type ReviewDecision = 'CONTINUE' | 'MODIFY' | 'INVESTIGATE';

export interface WeeklyReview {
  id?: string;
  user_id: string;
  start_date: string;
  end_date: string;
  weight_avg_start: number;
  weight_avg_end: number;
  adherence_pct: number;
  decision: ReviewDecision;
  summary: string;
  changes_json: Record<string, any>;
  created_at?: string;
}

// Full Unified User Context DTO passed to Agents
export interface UserContextDTO {
  profile: UserProfile;
  active_target: NutritionTarget;
  recent_7day_summary: {
    avg_calories: number;
    avg_protein: number;
    avg_steps: number;
    weight_trend_kg: number;
    adherence_score: number; // 0.0 to 1.0
  };
  active_day_type: string;
  today_logs: MealLog[];
  today_checkin?: DailyCheckin;
  recent_agent_memories: Record<string, any>;
}
