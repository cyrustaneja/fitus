import fetch from 'node-fetch';
import fs from 'fs';

async function run() {
  const env = fs.readFileSync('.env.local', 'utf8');
  const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1].trim();
  const url = 'https://xjosrqilgdlrssboyrff.supabase.co';

  console.log("Logging in...");
  const authRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': anonKey },
    body: JSON.stringify({ email: 'admin@fitus.app', password: 'admin123' })
  });
  const authData = await authRes.json();
  if (!authRes.ok) {
    console.log("Auth failed:", authData);
    return;
  }
  
  const token = authData.access_token;
  const uid = authData.user.id;
  
  console.log("Fetching profile for", uid);
  const profRes = await fetch(`${url}/rest/v1/profiles?id=eq.${uid}&select=*`, {
    headers: {
      'apikey': anonKey,
      'Authorization': `Bearer ${token}`
    }
  });
  
  const profData = await profRes.json();
  console.log("Profile Data:", profData);
}
run();
