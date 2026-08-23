import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { checkRateLimit, rateLimitResponse, extractUserId } from '@/lib/security/rateLimiter';
import { getCachedFoodData, setCachedFoodData } from '@/lib/cache/aiResponseCache';
import fs from 'fs';
import path from 'path';

// ─── Input validation ─────────────────────────────────────────────────────────

function sanitizeTranscript(raw: unknown): string {
  if (typeof raw !== 'string') throw new Error('Transcript must be a string.');
  const trimmed = raw.trim();
  if (trimmed.length === 0) throw new Error('Transcript is empty.');
  if (trimmed.length > 4000) throw new Error('Transcript too long (max 4000 chars).');
  // Strip HTML tags and JSON-injection characters
  return trimmed.replace(/<[^>]+>/g, '').replace(/[{}[\]]/g, '');
}

// ─── Gemini Prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are FitUs AI, a fitness and nutrition parsing assistant.
The user will give you a free-form voice log containing any mix of:
- Food items consumed throughout the day
- Workout exercises (sets, reps, duration, weights)
- Daily context: sleep hours, stress level (1-10), energy level (1-10)

Your job is to parse all information and return a STRICT JSON object according to the schema provided.
For food items: use 400g as the default portion size if no quantity is mentioned.
For exercises: extract sets, reps, duration, and weight if mentioned.
Only extract what is explicitly mentioned; do not invent data.
For plan_changes: list 1-3 brief (max 10 words each) changes to tomorrow's plan based on context (e.g. high stress → recovery day, low sleep → easier workout).

IMPORTANT: This is a fitness app only. Do NOT provide medical diagnoses or clinical advice.
Flag any concerning health inputs with "MEDICAL_REVIEW_REQUIRED" in the notes field.

Return ONLY the JSON object, no markdown, no explanation.`;

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    // ── Auth Check (user_id injected by middleware) ─────────────────────────
    const userId = extractUserId(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    // ── Rate Limiting ───────────────────────────────────────────────────────
    const { success, remaining, resetAt } = await checkRateLimit(userId, 'voice-log');
    if (!success) {
      return rateLimitResponse(remaining, resetAt);
    }

    // ── Input Validation ────────────────────────────────────────────────────
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }

    let transcript: string;
    const workoutContext = body.workoutContext || 'Home';
    const dietContext = body.dietContext || 'Home';
    try {
      transcript = sanitizeTranscript(body.transcript);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid transcript.';
      return NextResponse.json({ error: message }, { status: 400 });
    }

    // ── API Key Check ───────────────────────────────────────────────────────
    let apiKey = process.env.GEMINI_API_KEY;
    if (apiKey?.startsWith('GEMINI_API_KEY=')) apiKey = apiKey.replace('GEMINI_API_KEY=', '');
    if (apiKey?.startsWith('NEXT_PUBLIC_GEMINI_API_KEY=')) apiKey = apiKey.replace('NEXT_PUBLIC_GEMINI_API_KEY=', '');

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      console.error('[voice-log] GEMINI_API_KEY not configured');
      return NextResponse.json(
        { error: 'AI service not configured. Please set a valid GEMINI_API_KEY in Vercel.' },
        { status: 503 }
      );
    }

    // ── Fetch Deep User Context ─────────────────────────────────────────────
    const { createClient } = require('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );
    const { data: userProfile } = await supabaseAdmin.from('profiles').select('*').eq('id', userId).single();

    let dietSkill = '';
    let fitnessSkill = '';
    try {
      dietSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'diet-agent', 'SKILL.md'), 'utf8');
      fitnessSkill = fs.readFileSync(path.join(process.cwd(), '.agents', 'skills', 'fitness-agent', 'SKILL.md'), 'utf8');
    } catch (e) {
      console.error('[voice-log] Could not load agent skills', e);
    }

    const DYNAMIC_SYSTEM_PROMPT = `${SYSTEM_PROMPT}

USER CONTEXT FROM ONBOARDING:
Diet Type: ${userProfile?.dietary_preference || 'Not specified'}
Cravings: ${userProfile?.cravings || 'None'}
Bad Habits: ${userProfile?.bad_habits || 'None'}

DAILY CONTEXT (APPLY THESE TO YOUR GENERATION):
Workout Environment Today: ${workoutContext}
Diet Environment Today: ${dietContext}

STRICT AGENT RULES TO APPLY WHEN PARSING AND SUGGESTING PLAN CHANGES:
---
DIET AGENT RULES:
${dietSkill}
---
FITNESS AGENT RULES:
${fitnessSkill}
---
Use these rules strictly when suggesting 'plan_changes' and formatting the output.\`;

    // ── Call Gemini ─────────────────────────────────────────────────────────
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            food: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  name: { type: SchemaType.STRING },
                  quantity_g: { type: SchemaType.NUMBER },
                  confidence: { type: SchemaType.NUMBER },
                  calories: { type: SchemaType.NUMBER },
                  protein_g: { type: SchemaType.NUMBER },
                },
                required: ["name", "quantity_g", "confidence", "calories", "protein_g"],
              },
            },
            exercises: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  name: { type: SchemaType.STRING },
                  sets: { type: SchemaType.NUMBER },
                  reps: { type: SchemaType.NUMBER, nullable: true },
                  duration_minutes: { type: SchemaType.NUMBER, nullable: true },
                  weight_kg: { type: SchemaType.NUMBER, nullable: true },
                },
                required: ["name", "sets", "reps", "duration_minutes", "weight_kg"],
              },
            },
            context: {
              type: SchemaType.OBJECT,
              properties: {
                sleep_hours: { type: SchemaType.NUMBER, nullable: true },
                stress_level: { type: SchemaType.NUMBER, nullable: true },
                energy_level: { type: SchemaType.NUMBER, nullable: true },
                notes: { type: SchemaType.STRING, nullable: true },
              },
              required: ["sleep_hours", "stress_level", "energy_level", "notes"],
            },
            summary: { type: SchemaType.STRING },
            plan_changes: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
          },
          required: ["food", "exercises", "context", "summary", "plan_changes"],
        },
      },
    });

    const result = await model.generateContent([
      { text: DYNAMIC_SYSTEM_PROMPT },
      { text: `Voice log: "${transcript}"` },
    ]);

    const rawText = result.response.text().trim();
    const parsed = JSON.parse(rawText) as Record<string, unknown>;

    // ── Sanitize & Validate Output (XSS + bounds checking) ─────────────────
    const sanitizeStr = (s: unknown, maxLen = 200): string =>
      typeof s === 'string' ? s.replace(/[<>]/g, '').slice(0, maxLen) : '';

    const sanitizedFood = (parsed.food as Record<string, unknown>[]).map((item) => {
      const name = sanitizeStr(item.name, 100);
      const quantity_g = typeof item.quantity_g === 'number' ? Math.max(1, Math.min(5000, item.quantity_g)) : 400;
      const confidence = typeof item.confidence === 'number' ? Math.min(100, Math.max(0, item.confidence)) : 75;
      const calories = typeof item.calories === 'number' ? Math.max(0, item.calories) : 0;
      const protein_g = typeof item.protein_g === 'number' ? Math.max(0, item.protein_g) : 0;

      // Populate cache for future identical lookups
      if (name && calories > 0) {
        setCachedFoodData(name, quantity_g, { calories, protein_g, quantity_g });
      }

      return { name, quantity_g, confidence, calories, protein_g };
    });

    const sanitizedExercises = (parsed.exercises as Record<string, unknown>[]).map((ex) => ({
      name: sanitizeStr(ex.name, 80),
      sets: typeof ex.sets === 'number' ? Math.max(1, Math.min(20, ex.sets)) : 1,
      reps: typeof ex.reps === 'number' ? Math.max(1, Math.min(500, ex.reps)) : null,
      duration_minutes: typeof ex.duration_minutes === 'number' ? Math.max(1, Math.min(300, ex.duration_minutes)) : null,
      weight_kg: typeof ex.weight_kg === 'number' ? Math.max(0, Math.min(600, ex.weight_kg)) : null,
    }));

    const ctx = parsed.context as Record<string, unknown>;
    const sanitizedContext = {
      sleep_hours: typeof ctx.sleep_hours === 'number' ? Math.min(24, Math.max(0, ctx.sleep_hours)) : null,
      stress_level: typeof ctx.stress_level === 'number' ? Math.min(10, Math.max(1, Math.round(ctx.stress_level))) : null,
      energy_level: typeof ctx.energy_level === 'number' ? Math.min(10, Math.max(1, Math.round(ctx.energy_level))) : null,
      notes: typeof ctx.notes === 'string' ? sanitizeStr(ctx.notes, 500) : null,
    };

    const planChanges = Array.isArray(parsed.plan_changes)
      ? (parsed.plan_changes as unknown[]).slice(0, 3).map((c) => sanitizeStr(c, 100))
      : [];

    const responseData = {
      food: sanitizedFood,
      exercises: sanitizedExercises,
      context: sanitizedContext,
      summary: sanitizeStr(parsed.summary, 500),
      plan_changes: planChanges,
      ai_suggestion: true, // Transparency label — required for compliance
    };

    // ── Write to Supabase ───────────────────────────────────────────────────
    const { createClient } = require('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    const logDate = new Date().toISOString().split('T')[0];
    const totalCalories = sanitizedFood.reduce((sum, item) => sum + (item.calories || 0), 0);
    const totalProtein = sanitizedFood.reduce((sum, item) => sum + (item.protein_g || 0), 0);

    const { error: dbError } = await supabaseAdmin
      .from('daily_logs')
      .upsert({
        user_id: userId,
        log_date: logDate,
        calories_consumed: totalCalories,
        protein_consumed: totalProtein,
        sleep_hours: sanitizedContext.sleep_hours,
        stress_level: sanitizedContext.stress_level,
        food_entries: sanitizedFood,
        workout_entries: sanitizedExercises,
        ai_summary: responseData.summary,
      }, { onConflict: 'user_id,log_date' });

    if (dbError) {
      console.error('[voice-log] Error saving to Supabase:', dbError);
    }

    return NextResponse.json(responseData, {
      headers: {
        'X-RateLimit-Remaining': String(remaining),
        'X-RateLimit-Reset': String(resetAt),
      },
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    console.error('[voice-log] Unhandled error:', message);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
