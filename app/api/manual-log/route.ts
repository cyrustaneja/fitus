import { NextRequest, NextResponse } from 'next/server';
import { extractUserId } from '@/lib/security/rateLimiter';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { type, data } = body; // type: 'meal' | 'workout', data: object

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );

    const today = new Date().toISOString().split('T')[0];

    // Fetch existing log
    const { data: log } = await supabase
      .from('daily_logs')
      .select('parsed_data')
      .eq('user_id', userId)
      .eq('date', today)
      .single();

    let parsedData = log?.parsed_data || { food_items: [], workout_exercises: [], daily_context: {} };
    if (!parsedData.food_items) parsedData.food_items = [];
    if (!parsedData.workout_exercises) parsedData.workout_exercises = [];

    if (type === 'meal') {
      parsedData.food_items.push(data);
    } else if (type === 'workout') {
      parsedData.workout_exercises.push(data);
    }

    // Upsert
    await supabase.from('daily_logs').upsert({
      user_id: userId,
      date: today,
      parsed_data: parsedData,
      raw_transcript: 'Manual Entry'
    });

    return NextResponse.json({ success: true, parsedData });
  } catch (err: any) {
    console.error('[manual-log] Error:', err.message);
    return NextResponse.json({ error: 'Failed to save log' }, { status: 500 });
  }
}
