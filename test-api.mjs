import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase env vars");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase.from('templates').select('id, name').limit(1);
  if (error || !data || data.length === 0) {
    console.error('No templates found.');
    return;
  }
  
  const templateId = data[0].id;
  console.log(`Testing /api/send with template: "${data[0].name}" (ID: ${templateId})`);
  
  const payload = {
    template_id: templateId,
    to: 'prajwalsingh00017@gmail.com',
    payload: { user: { name: 'Terminal Tester' } }
  };

  try {
    const res = await fetch('http://localhost:3000/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    console.log(`\nStatus: ${res.status}`);
    console.log('Response:', json);
  } catch(e) {
    console.error('Error fetching:', e);
  }
}
run();
