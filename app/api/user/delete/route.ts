import { NextRequest, NextResponse } from 'next/server';
import { extractUserId } from '@/lib/security/rateLimiter';
import { supabase } from '@/lib/db/supabaseClient';

export async function DELETE(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    // Cascade delete across all tables
    await Promise.all([
      supabase.from('meal_logs').delete().eq('user_id', userId),
      supabase.from('workout_sessions').delete().eq('user_id', userId),
      supabase.from('workout_plans').delete().eq('user_id', userId),
      supabase.from('meal_plans').delete().eq('user_id', userId),
      supabase.from('daily_checkins').delete().eq('user_id', userId),
      supabase.from('nutrition_target_history').delete().eq('user_id', userId),
      supabase.from('monitoring_events').delete().eq('user_id', userId),
      supabase.from('weekly_reviews').delete().eq('user_id', userId),
      supabase.from('profiles').delete().eq('id', userId),
    ]);

    return NextResponse.json({
      success: true,
      message: 'All personal and health data has been permanently deleted.',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Deletion failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
