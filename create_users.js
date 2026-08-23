const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://xjosrqilgdlrssboyrff.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhqb3NycWlsZ2RscnNzYm95cmZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODczODYzNzMsImV4cCI6MjEwMjk2MjM3M30.P_hbROJQPyMKBWD_5ExPIm7_eNNBK6Oqxb90suyH3Nw');

async function run() {
  const { data: d1, error: e1 } = await supabase.auth.signUp({ email: 'cyrus@fitus.com', password: 'cyrus123' });
  if (e1) console.error("Error creating cyrus:", e1.message);
  else console.log("Created cyrus");

  const { data: d2, error: e2 } = await supabase.auth.signUp({ email: 'stuti@fitus.com', password: 'stuti123' });
  if (e2) console.error("Error creating stuti:", e2.message);
  else console.log("Created stuti");
}
run();
