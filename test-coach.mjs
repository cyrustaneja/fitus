import fs from 'fs';
const env = fs.readFileSync('.env.local', 'utf8');
const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1].trim();

const authRes = await fetch('https://xjosrqilgdlrssboyrff.supabase.co/auth/v1/token?grant_type=password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'apikey': anonKey },
  body: JSON.stringify({ email: 'admin@fitus.app', password: 'admin123' })
});
const authData = await authRes.json();

console.log("Logged in, getting token...");

const coachRes = await fetch('https://fitus-app.vercel.app/api/coach', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Cookie': `sb-xjosrqilgdlrssboyrff-auth-token=${JSON.stringify([authData.access_token, authData.refresh_token, null, null, null])}`
  },
  body: JSON.stringify({ message: "Hello" })
});

console.log("Coach API Status:", coachRes.status);
console.log("Coach API Response:", await coachRes.text());
