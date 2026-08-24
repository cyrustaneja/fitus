import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { extractUserId } from '@/lib/security/rateLimiter';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { calculateNutritionStrategy } from '@/lib/engine/nutritionCalculator';

export async function POST(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }

    const { dietContext = 'Home', workoutContext = 'Gym' } = body;

    let apiKey = process.env.GEMINI_API_KEY;
    if (apiKey?.startsWith('GEMINI_API_KEY=')) apiKey = apiKey.replace('GEMINI_API_KEY=', '');
    if (apiKey?.startsWith('NEXT_PUBLIC_GEMINI_API_KEY=')) apiKey = apiKey.replace('NEXT_PUBLIC_GEMINI_API_KEY=', '');

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return NextResponse.json({ error: 'AI service not configured.' }, { status: 503 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
    }

    // 1. Calculate deterministic macros
    const macros = calculateNutritionStrategy({
      age: profile.age || 30,
      sex: profile.sex || 'male',
      height_cm: profile.height_cm || 175,
      current_weight_kg: profile.current_weight_kg || 80,
      target_weight_kg: profile.target_weight_kg || 75,
      daily_activity_level: profile.activity_level || 'lightly_active',
    });

    let dietSkill = '';
    let fitnessSkill = '';
    try {
      dietSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'diet-agent', 'SKILL.md'), 'utf8');
      fitnessSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'fitness-agent', 'SKILL.md'), 'utf8');
    } catch (e) {
      console.log('Skipping skill injection');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            diet_plan: {
              type: SchemaType.ARRAY,
              description: "Array of detailed meals/snacks/drinks for the day, including morning jeera water, mid-day snacks, etc.",
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  time: { type: SchemaType.STRING, description: "e.g., 07:00 AM" },
                  meal_name: { type: SchemaType.STRING, description: "e.g., Morning Detox, Breakfast, Mid-Day Snack" },
                  description: { type: SchemaType.STRING, description: "Detailed description of the food items." },
                },
                required: ["time", "meal_name", "description"]
              }
            },
            workout_plan: {
              type: SchemaType.OBJECT,
              properties: {
                title: { type: SchemaType.STRING },
                exercises: {
                  type: SchemaType.ARRAY,
                  items: {
                    type: SchemaType.OBJECT,
                    properties: {
                      name: { type: SchemaType.STRING },
                      details: { type: SchemaType.STRING, description: "Sets, reps, or duration." },
                      video_search_query: { type: SchemaType.STRING, description: "A highly specific YouTube search query to find a tutorial for this exercise, e.g., 'how to do barbell squat proper form'" }
                    },
                    required: ["name", "details", "video_search_query"]
                  }
                }
              },
              required: ["title", "exercises"]
            },
            coach_message: { type: SchemaType.STRING, description: "A brief, encouraging, strict message from the AI Coach about today's plan." }
          },
          required: ["diet_plan", "workout_plan", "coach_message"]
        }
      }
    });

    const prompt = `
Generate a highly detailed, minute-by-minute protocol for the user for today.
User Profile: Age ${profile.age}, ${profile.current_weight_kg}kg, Target: ${profile.target_weight_kg}kg.
Strict Macros: ${macros.calorie_target} kcal, ${macros.protein_target_g}g Protein.

Diet Context: ${dietContext} (Generate meals based on this. Ensure Indian nuances like morning Jeera water, mid-day digestive snacks are included. DO NOT EXCEED MACROS.)
Workout Context: ${workoutContext} (Generate exercises based on this context.)

Diet Agent Skill Rules:
${dietSkill}

Fitness Agent Skill Rules:
${fitnessSkill}
`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text();
    
    // Strip markdown formatting if Gemini included it despite responseMimeType
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch (e) {
      console.error('[agent-plan] JSON Parse Error. Raw response:', responseText);
      return NextResponse.json({ error: 'AI returned invalid JSON.' }, { status: 500 });
    }

    return NextResponse.json({ ...parsedData, macros });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error.';
    console.error('[agent-plan] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
