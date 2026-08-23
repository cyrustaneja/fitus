import fs from 'fs';
const env = fs.readFileSync('.env.local', 'utf8');
const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1].trim();

async function login(email, password) {
  const res = await fetch('https://xjosrqilgdlrssboyrff.supabase.co/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': anonKey
    },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  console.log(email, res.ok ? "Success!" : "Failed:", data.error_description || data.msg);
}

await login('admin@fitus.app', 'admin123');
await login('sarah01@fitus.app', 'SARAH01');
