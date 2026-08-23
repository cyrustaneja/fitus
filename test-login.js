const { createClient } = require('@supabase/supabase-js');
const url = 'https://xjosrqilgdlrssboyrff.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhqb3NycWlsZ2RscnNzYm95cmZmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzM4NjM3MywiZXhwIjoyMTAyOTYyMzczfQ.ynJ608OgqbzacCe_VJhQE4JkkWCFpn9ZKdNqUjMqkdg'; // Service key for testing, wait, signIn uses ANON KEY!

// Let's get anon key from .env.local
const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1];

const supabase = createClient(url, anonKey);
async function test() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin@fitus.app',
    password: 'admin123'
  });
  console.log("Admin Result:", error ? error.message : "Success!", data?.user?.id);
  
  const { data: d2, error: e2 } = await supabase.auth.signInWithPassword({
    email: 'sarah01@fitus.app',
    password: 'SARAH01'
  });
  console.log("Sarah Result:", e2 ? e2.message : "Success!", d2?.user?.id);
}
test();
