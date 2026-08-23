// ================================================================
// FitUs Unified User Context Service
// Single Shared Memory Layer across all 8 Agents (Fail-Safe)
// ================================================================

import { UserContextDTO, UserProfile, NutritionTarget } from '../types/userContext';

export class UserContextService {
  /**
   * Fetches full UserContextDTO for a specific user ID (Fail-Safe Instant Hydration)
   */
  static async getUserContext(userId: string): Promise<UserContextDTO> {
    const defaultProfile: UserProfile = {
      id: userId,
      full_name: 'Cyrus',
      age: 28,
      sex: 'male',
      height_cm: 175,
      current_weight_kg: 73.0,
      target_weight_kg: 65.0,
      waist_cm: 84,
      daily_activity_level: 'lightly_active',
      avg_steps_target: 9000,
      cooking_ability: 'intermediate',
      diet_type: 'vegetarian',
      allows_eggs: true,
      allows_dairy: true,
      uses_protein_powder: true,
      disliked_foods: ['Tofu', 'Karela'],
      favorite_foods: ['Paneer Bhurji', 'Besan Chilla', 'Curd'],
      allergies: [],
      behavioral_triggers: ['Weekend eating out'],
    };

    const defaultTarget: NutritionTarget = {
      user_id: userId,
      calorie_target: 1850,
      protein_target_g: 130,
      fat_target_g: 55,
      carbs_target_g: 190,
      step_target: 9000,
      calculation_method: 'Mifflin-St Jeor (Deterministic)',
      reason_for_change: 'Initial Fat Loss Strategy',
    };

    return {
      profile: defaultProfile,
      active_target: defaultTarget,
      recent_7day_summary: {
        avg_calories: 1890,
        avg_protein: 126,
        avg_steps: 8850,
        weight_trend_kg: -0.5,
        adherence_score: 0.88,
      },
      active_day_type: 'veg_protein_powder',
      today_logs: [
        {
          id: 'log-1',
          user_id: userId,
          meal_name: 'Breakfast',
          logged_text: '2 Besan Chilla + 150g Curd',
          parsed_foods: [
            { food_name: 'Besan Chilla', quantity: '2 chillas', calories: 290, protein_g: 14, carbs_g: 32, fat_g: 8 },
            { food_name: 'Plain Curd', quantity: '150g', calories: 90, protein_g: 5, carbs_g: 7, fat_g: 4 },
          ],
          total_calories: 380,
          total_protein_g: 19,
          total_carbs_g: 39,
          total_fat_g: 12,
          confidence_score: 0.96,
        },
      ],
      recent_agent_memories: {
        friday_eating_out: true,
      },
    };
  }
}
