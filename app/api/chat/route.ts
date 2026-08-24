import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { extractUserId } from '@/lib/security/rateLimiter';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || !body.message) {
      return NextResponse.json({ error: 'Invalid message.' }, { status: 400 });
    }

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

    let dietSkill = '';
    let fitnessSkill = '';
    try {
      dietSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'diet-agent', 'SKILL.md'), 'utf8');
      fitnessSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'fitness-agent', 'SKILL.md'), 'utf8');
    } catch (e) {
      console.log('Skipping skill injection');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // We use Structured JSON Output so the frontend can automatically update the plan
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.6-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            reply: { type: SchemaType.STRING, description: "Your conversational response to the user." },
            updated_diet_plan: {
              type: SchemaType.ARRAY,
              description: "Only include this if the user asked to change their diet plan. Returns the fully updated array of meals.",
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  time: { type: SchemaType.STRING },
                  meal_name: { type: SchemaType.STRING },
                  description: { type: SchemaType.STRING }
                },
                required: ["time", "meal_name", "description"]
              }
            },
            updated_workout_plan: {
              type: SchemaType.OBJECT,
              description: "Only include this if the user asked to change their workout plan. Returns the fully updated workout object.",
              properties: {
                title: { type: SchemaType.STRING },
                exercises: {
                  type: SchemaType.ARRAY,
                  items: {
                    type: SchemaType.OBJECT,
                    properties: {
                      name: { type: SchemaType.STRING },
                      details: { type: SchemaType.STRING },
                      video_search_query: { type: SchemaType.STRING }
                    },
                    required: ["name", "details", "video_search_query"]
                  }
                }
              },
              required: ["title", "exercises"]
            }
          },
          required: ["reply"]
        }
      }
    });

    const prompt = `
You are the strict FitUs AI Coach (handling both Diet and Fitness).
User Profile: Age ${profile?.age}, Weight ${profile?.current_weight_kg}kg.
Current Plan: ${JSON.stringify(body.current_plan || {})}

The user is talking to you. If they ask a question, answer concisely.
If they ask to CHANGE or SWAP a meal/exercise, YOU MUST return the FULL updated_diet_plan or updated_workout_plan array along with your reply! Keep the macros strict.

Diet Agent Rules:
${dietSkill}

Fitness Agent Rules:
${fitnessSkill}

User Message: "${body.message}"
`;

    const result = await model.generateContent(prompt);
    let parsed = null;
    
    try {
      let text = result.response.text();
      text = text.replace(/```json\s*/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse Chat AI response:', e);
      return NextResponse.json({ error: 'AI returned invalid structure.' }, { status: 500 });
    }

    return NextResponse.json(parsed);

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error.';
    console.error('[chat] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
