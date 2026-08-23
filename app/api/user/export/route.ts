import { NextRequest, NextResponse } from 'next/server';
import { extractUserId } from '@/lib/security/rateLimiter';
import { supabase } from '@/lib/db/supabaseClient';

export async function GET(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    // Fetch all user records across tables
    const [profileRes, mealsRes, workoutsRes, checkinsRes, targetsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('meal_logs').select('*').eq('user_id', userId),
      supabase.from('workout_sessions').select('*').eq('user_id', userId),
      supabase.from('daily_checkins').select('*').eq('user_id', userId),
      supabase.from('nutrition_target_history').select('*').eq('user_id', userId),
    ]);

    const exportPayload = {
      export_metadata: {
        user_id: userId,
        exported_at: new Date().toISOString(),
        format: 'FitUs_Standard_GDPR_Export_v1',
      },
      profile: profileRes.data || null,
      meal_logs: mealsRes.data || [],
      workout_sessions: workoutsRes.data || [],
      daily_checkins: checkinsRes.data || [],
      target_history: targetsRes.data || [],
    };

    return new NextResponse(JSON.stringify(exportPayload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="fitus_data_export_${userId}.json"`,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Export failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
