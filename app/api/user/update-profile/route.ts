import { NextRequest, NextResponse } from 'next/server';
import { extractUserId } from '@/lib/security/rateLimiter';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const userId = extractUserId(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );

    const { error } = await supabase
      .from('profiles')
      .update(body)
      .eq('id', userId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[update-profile] Error:', err.message);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
