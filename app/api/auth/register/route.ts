import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Supabase credentials not configured.' }, { status: 500 });
  }

  const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  try {
    const body = await request.json();
    const { id, name, sex, current_weight_kg, target_weight_kg, calories_target, protein_g } = body;

    if (!id || !name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const email = `${id.toLowerCase()}@fitus.app`;
    const password = id.toUpperCase(); // Password is the client ID in uppercase

    // 1. Create User in Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const userId = authData.user.id;

    // 2. Create Profile
    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      id: userId,
      client_id: id.toUpperCase(),
      name,
      role: 'client',
      sex: sex || 'female',
      age: 28,
      height_cm: 165,
      current_weight_kg: Number(current_weight_kg),
      target_weight_kg: Number(target_weight_kg),
      calories_target: Number(calories_target),
      protein_g: Number(protein_g),
      status: 'active',
      created_at: new Date().toISOString(),
    });

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Client registered' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
