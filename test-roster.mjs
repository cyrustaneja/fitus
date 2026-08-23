import fs from 'fs';
const env = fs.readFileSync('.env.local', 'utf8');
const anonKey = env.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')).split('=')[1].trim();

const res = await fetch('https://xjosrqilgdlrssboyrff.supabase.co/rest/v1/profiles?select=*', {
  headers: {
    'apikey': anonKey,
    'Authorization': 'Bearer ' + anonKey
  }
});
const data = await res.json();
console.log("Roster Length:", data.length);
