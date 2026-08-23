import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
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
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

    const prompt = `
You are the strict FitUs AI Coach (handling both Diet and Fitness).
User Profile: Age ${profile?.age}, Weight ${profile?.current_weight_kg}kg.
The user is asking a question about their diet or workout.
Answer concisely and strictly, enforcing macro discipline and healthy habits.

Diet Agent Rules:
${dietSkill}

Fitness Agent Rules:
${fitnessSkill}

User Message: "${body.message}"
`;

    const result = await model.generateContent(prompt);
    return NextResponse.json({ reply: result.response.text() });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error.';
    console.error('[chat] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
