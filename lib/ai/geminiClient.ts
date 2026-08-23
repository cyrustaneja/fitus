// ================================================================
// FitUs Google Gemini AI Integration Engine (Free API Key)
// Gemini 2.0 Flash for Natural Language Food Parsing & AI Coaching
// ================================================================

import { GoogleGenAI, Type } from '@google/genai';
import { UserContextDTO, MealItem } from '../types/userContext';

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

export const ai = new GoogleGenAI({ apiKey });

/**
 * Natural Language Food Parser using Gemini 2.0 Flash
 */
export async function parseFoodLogWithGemini(loggedText: string): Promise<{
  meal_name: string;
  items: MealItem[];
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  confidence_score: number;
}> {
  if (!apiKey) {
    // Fallback simulation when API key is pending
    return {
      meal_name: 'Parsed Log',
      items: [
        { food_name: 'Multigrain Roti', quantity: '2 rotis', calories: 160, protein_g: 6, carbs_g: 30, fat_g: 2 },
        { food_name: 'Paneer Bhurji', quantity: '150g', calories: 340, protein_g: 22, carbs_g: 8, fat_g: 24 },
        { food_name: 'Plain Curd', quantity: '150g', calories: 90, protein_g: 5, carbs_g: 7, fat_g: 4 },
      ],
      total_calories: 590,
      total_protein_g: 33,
      total_carbs_g: 45,
      total_fat_g: 30,
      confidence_score: 0.95,
    };
  }

  const prompt = `You are an expert sports nutritionist parsing a user's natural language meal description: "${loggedText}".
Extract all food items, estimate their individual quantities, calories, protein (g), carbs (g), and fat (g).
Return structured JSON output matching the requested schema accurately.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            meal_name: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  food_name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  calories: { type: Type.INTEGER },
                  protein_g: { type: Type.INTEGER },
                  carbs_g: { type: Type.INTEGER },
                  fat_g: { type: Type.INTEGER },
                },
                required: ['food_name', 'quantity', 'calories', 'protein_g', 'carbs_g', 'fat_g'],
              },
            },
            total_calories: { type: Type.INTEGER },
            total_protein_g: { type: Type.INTEGER },
            total_carbs_g: { type: Type.INTEGER },
            total_fat_g: { type: Type.INTEGER },
            confidence_score: { type: Type.NUMBER },
          },
          required: ['meal_name', 'items', 'total_calories', 'total_protein_g', 'total_carbs_g', 'total_fat_g', 'confidence_score'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return parsed;
  } catch (error) {
    console.error('Gemini Food Parser Error:', error);
    throw error;
  }
}

/**
 * Conversational AI Coach Generator using Gemini 2.0 Flash
 */
export async function getCoachResponseWithGemini(
  userMessage: string,
  contextDTO: UserContextDTO
): Promise<string> {
  if (!apiKey) {
    return `Hello ${contextDTO.profile.full_name || 'there'}! I'm your FitUs AI Fat-Loss Coach. You have ${contextDTO.active_target.calorie_target - contextDTO.recent_7day_summary.avg_calories} kcal remaining today. How can I assist your execution?`;
  }

  const systemInstruction = `You are FitUs — a proactive, highly competent AI fat-loss coach.
User Context:
- Target Calories: ${contextDTO.active_target.calorie_target} kcal
- Target Protein: ${contextDTO.active_target.protein_target_g} g
- Current Day Strategy: ${contextDTO.active_day_type}
- Diet Type: ${contextDTO.profile.diet_type}
- Disliked Foods: ${contextDTO.profile.disliked_foods.join(', ')}

COACHING RULES:
1. Be direct, practical, and empathetic.
2. NEVER advocate compensatory starvation or extreme post-overeating restriction.
3. Reference real user context data whenever appropriate.
4. Keep responses concise and action-oriented.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: userMessage,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text || 'I am analyzing your data to provide the best recommendation.';
  } catch (error) {
    console.error('Gemini Coach Response Error:', error);
    return 'I encountered an issue connecting to Gemini. Please try again.';
  }
}
