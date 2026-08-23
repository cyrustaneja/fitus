const SUPABASE_URL = 'https://xjosrqilgdlrssboyrff.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhqb3NycWlsZ2RscnNzYm95cmZmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzM4NjM3MywiZXhwIjoyMTAyOTYyMzczfQ.ynJ608OgqbzacCe_VJhQE4JkkWCFpn9ZKdNqUjMqkdg';

const DEFAULT_CLIENTS = [
  {
    id: 'ADMIN',
    name: 'Master Coach Cyrus',
    role: 'admin',
    sex: 'male',
    age: 28,
    height_cm: 175,
    current_weight_kg: 73,
    target_weight_kg: 65,
    calories_target: 1850,
    protein_g: 146,
    status: 'active',
    biomarkers: 'Low Vit D3',
    password: 'admin123',
    email: 'admin@fitus.app',
  },
  {
    id: 'SARAH01',
    name: 'Sarah Jenkins',
    role: 'client',
    sex: 'female',
    age: 26,
    height_cm: 165,
    current_weight_kg: 68,
    target_weight_kg: 60,
    calories_target: 1420,
    protein_g: 120,
    status: 'active',
    track_cycle: true,
    last_period_date: '2026-08-16',
    biomarkers: 'Low Vit D3 (14 ng/mL), low iron',
    password: 'SARAH01',
    email: 'sarah01@fitus.app',
  },
  {
    id: 'ROHAN02',
    name: 'Rohan Sharma',
    role: 'client',
    sex: 'male',
    age: 31,
    height_cm: 180,
    current_weight_kg: 84,
    target_weight_kg: 74,
    calories_target: 1950,
    protein_g: 168,
    status: 'active',
    biomarkers: 'Borderline high fasting glucose (108 mg/dL)',
    password: 'ROHAN02',
    email: 'rohan02@fitus.app',
  },
  {
    id: 'PRIYA03',
    name: 'Priya Patel',
    role: 'client',
    sex: 'female',
    age: 29,
    height_cm: 160,
    current_weight_kg: 62,
    target_weight_kg: 55,
    calories_target: 1350,
    protein_g: 110,
    status: 'active',
    track_cycle: true,
    last_period_date: '2026-08-12',
    biomarkers: 'Low B12',
    password: 'PRIYA03',
    email: 'priya03@fitus.app',
  },
];

async function seed() {
  console.log('Starting seed...');
  for (const client of DEFAULT_CLIENTS) {
    console.log(`Processing ${client.email}...`);
    
    // 1. Create Auth User
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'apikey': SERVICE_ROLE_KEY
      },
      body: JSON.stringify({
        email: client.email,
        password: client.password,
        email_confirm: true
      })
    });
    
    const authData = await authRes.json();
    if (!authRes.ok) {
      console.log(`Auth Error for ${client.email}:`, authData);
      continue;
    }
    
    const userId = authData.id;
    
    // 2. Insert Profile
    const profileRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'apikey': SERVICE_ROLE_KEY,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        id: userId,
        client_id: client.id,
        name: client.name,
        role: client.role,
        sex: client.sex,
        age: client.age,
        height_cm: client.height_cm,
        current_weight_kg: client.current_weight_kg,
        target_weight_kg: client.target_weight_kg,
        calories_target: client.calories_target,
        protein_g: client.protein_g,
        status: client.status,
        biomarkers: client.biomarkers,
        track_cycle: client.track_cycle,
        last_period_date: client.last_period_date,
      })
    });
    
    if (!profileRes.ok) {
      const profileError = await profileRes.json();
      console.log(`Profile Error for ${client.email}:`, profileError);
    } else {
      console.log(`✅ Seeded ${client.name} successfully.`);
    }
  }
}

seed();
