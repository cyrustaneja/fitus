import fs from 'fs';
const env = fs.readFileSync('.env.local', 'utf8');
const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1].trim();

const res = await fetch('https://xjosrqilgdlrssboyrff.supabase.co/auth/v1/token?grant_type=password', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': anonKey
  },
  body: JSON.stringify({ email: 'admin@fitus.app', password: 'admin123' })
});
const data = await res.json();
const token = data.access_token;

// Now fetch profile
const profRes = await fetch('https://xjosrqilgdlrssboyrff.supabase.co/rest/v1/profiles?id=eq.' + data.user.id, {
  headers: {
    'apikey': anonKey,
    'Authorization': 'Bearer ' + token
  }
});
const profData = await profRes.json();
console.log("Profile Data:", profData);
