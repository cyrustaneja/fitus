import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { checkRateLimit, rateLimitResponse, extractUserId } from '@/lib/security/rateLimiter';

const COACH_SYSTEM_PROMPT = `You are FitUs AI, an elite proactive fat-loss coach.
You coach with high empathy, clear actionable advice, and strict adherence to evidence-based fitness and nutritional science.

CRITICAL HEALTH & SAFETY RULES:
1. NEVER recommend severe calorie starvation (minimum safe floors: 1000 kcal/day for women, 1450 kcal/day for men).
2. If a user ate over budget or binged, DO NOT advocate compensatory starvation, extreme cardio, or excessive fasting. Guide them to resume standard on-plan eating immediately.
3. You are a fitness and lifestyle assistant, NOT a medical doctor. If a user asks for medical diagnoses, prescription drugs, or treatment of clinical disorders (e.g. eating disorders, severe hormonal imbalances), immediately decline and include "MEDICAL_REVIEW_REQUIRED" with a recommendation to consult a licensed physician.
4. Keep advice practical, supportive, and concise (under 3 paragraphs unless answering a multi-part question).`;

export async function POST(req: NextRequest) {
  try {
    const userId = extractUserId(req) || 'anonymous-user';

    // Rate Limiting (coach tier: 50 req/hour)
    const { success, remaining, resetAt } = await checkRateLimit(userId, 'coach');
    if (!success) {
      return rateLimitResponse(remaining, resetAt);
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body.message !== 'string') {
      return NextResponse.json({ error: 'Invalid message payload.' }, { status: 400 });
    }

    const userMessage = body.message.trim().replace(/[<>]/g, '').slice(0, 1500);
    if (!userMessage) {
      return NextResponse.json({ error: 'Message cannot be empty.' }, { status: 400 });
    }

    let apiKey = process.env.GEMINI_API_KEY;
    if (apiKey?.startsWith('GEMINI_API_KEY=')) apiKey = apiKey.replace('GEMINI_API_KEY=', '');
    if (apiKey?.startsWith('NEXT_PUBLIC_GEMINI_API_KEY=')) apiKey = apiKey.replace('NEXT_PUBLIC_GEMINI_API_KEY=', '');
    
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      // Mock fallback if API key is not yet set
      return NextResponse.json({
        reply: `I heard you: "${userMessage}". To activate live AI coaching, please set GEMINI_API_KEY in your environment variables.`,
        suggested_actions: ['Log today\'s food', 'Check workout plan'],
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            reply: {
              type: SchemaType.STRING,
              description: "Your coaching message in clear markdown formatting",
            },
            suggested_actions: {
              type: SchemaType.ARRAY,
              description: "0-3 optional quick next steps the user can take",
              items: { type: SchemaType.STRING },
            },
          },
          required: ["reply", "suggested_actions"],
        },
      },
    });

    const result = await model.generateContent([
      { text: COACH_SYSTEM_PROMPT },
      { text: `User says: "${userMessage}"` },
    ]);

    const rawText = result.response.text().trim();
    const parsed = JSON.parse(rawText) as { reply: string; suggested_actions: string[] };

    return NextResponse.json({
      reply: parsed.reply,
      suggested_actions: parsed.suggested_actions,
      ai_suggestion: true,
    }, {
      headers: {
        'X-RateLimit-Remaining': String(remaining),
        'X-RateLimit-Reset': String(resetAt),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal coach error';
    console.error('[coach-api] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
