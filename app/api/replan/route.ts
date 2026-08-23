import { NextResponse } from 'next/server';
import { triggerReplan, ReplanInput } from '../../../lib/engine/replanEngine';
// import { createClient } from '@supabase/supabase-js'; // Assuming Supabase client is setup elsewhere

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { user_id } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // 1. Fetch current user context from Supabase
    // const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    // const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', user_id).single();
    
    // if (error || !profile) {
    //   return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    // }

    // Simulated Profile Data for the engine
    const mockProfileData = {
      age: 30, // profile.age
      sex: 'male' as const, // profile.sex
      height_cm: 180, // profile.height_cm
      current_weight_kg: 85, // profile.current_weight_kg
      target_weight_kg: 75, // profile.target_weight_kg
      daily_activity_level: 'lightly_active' as const, // profile.daily_activity_level
      original_goal_date: '2026-12-31' // profile.original_goal_date
    };

    // 2. Trigger the Deterministic Math Engine
    const replanResult = triggerReplan(mockProfileData);

    // 3. Update the database with the safe, new targets
    // await supabase.from('profiles').update({
    //   calories_target: replanResult.new_calorie_target,
    //   protein_g: replanResult.protein_target_g,
    //   current_goal_date: replanResult.new_goal_date,
    //   agent_state: 'ACTIVE' // Switch back to active tracking
    // }).eq('id', user_id);

    // 4. (Optional) Trigger a WhatsApp message to inform the user of the new plan
    console.log(`[Replan Engine] Success for ${user_id}. Deadline Extended: ${replanResult.deadline_extended}`);

    return NextResponse.json({ 
      success: true, 
      message: replanResult.message,
      data: replanResult
    }, { status: 200 });

  } catch (error) {
    console.error('[Replan API Error]', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
