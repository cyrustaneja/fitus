// ================================================================
// FitUs Client Roster & Master Auth Engine (Supabase Integration)
// ================================================================

import { supabase } from '../db/supabaseClient';

export interface ClientProfile {
  id: string; // The UUID from auth.users
  client_id: string; // e.g. "CYRUS01"
  name: string; // e.g. "Cyrus Taneja"
  role: 'admin' | 'client';
  sex: 'male' | 'female';
  age: number;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  calories_target: number;
  protein_g: number;
  status: 'active' | 'onboarding' | 'completed';
  biomarkers?: string;
  track_cycle?: boolean;
  last_period_date?: string;
  dietary_preference?: 'veg' | 'non-veg' | 'vegan' | 'eggetarian';
  created_at?: string;
}

// ─── Fetch Clients from Supabase ─────────────────────────────────────────────

export async function getClientRoster(): Promise<ClientProfile[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
  if (error) {
    console.error('Error fetching roster:', error);
    return [];
  }
  return data as ClientProfile[];
}

export async function saveClientToRoster(client: ClientProfile) {
  const { error } = await supabase.from('profiles').upsert(client);
  if (error) {
    console.error('Error saving client:', error);
  }
}

// ─── Universal Authenticator ──────────────────────────────────────────────────

export interface AuthResult {
  success: boolean;
  user?: ClientProfile;
  error?: string;
}

export async function authenticateUser(identifier: string, secret: string): Promise<AuthResult> {
  const cleanId = identifier.trim().toLowerCase();
  const cleanSecret = secret.trim();

  // Determine email based on input. We expect the secret to be the Client ID (e.g. SARAH01)
  // or "admin123" for admin.
  let email = '';
  
  if ((cleanId === 'admin' || cleanId === 'admin@fitus.app' || cleanId === 'cyrus' || cleanId === 'master coach cyrus') && cleanSecret === 'admin123') {
    email = 'admin@fitus.app';
  } else {
    // If it's a client login, the password is the client_id. We map this to email: [client_id]@fitus.app
    email = `${cleanSecret.toLowerCase()}@fitus.app`;
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password: cleanSecret,
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error: 'Invalid credentials. Enter "admin" / "admin123" or your Client Name & ID.',
    };
  }

  // Fetch their profile
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  if (profileError || !profileData) {
    return {
      success: false,
      error: 'Profile not found in database.',
    };
  }

  return { success: true, user: profileData as ClientProfile };
}
