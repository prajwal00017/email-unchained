import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const { data, error } = await supabase.from('templates').select('id, name').limit(1);
  if (error || !data || data.length === 0) {
    console.error('No templates found.');
    return;
  }
  console.log(`\nFound Template: ${data[0].name}`);
  console.log(`Template ID: ${data[0].id}`);
  console.log('\nRun the following PowerShell command to test the API:\n');
  
  const payload = {
    template_id: data[0].id,
    to: 'test-recipient@example.com',
    payload: { user: { name: 'Terminal Tester' } }
  };

  const jsonPayload = JSON.stringify(payload).replace(/"/g, '\\"');
  
  console.log(`Invoke-RestMethod -Uri "http://localhost:3000/api/send" -Method Post -Headers @{ "Content-Type" = "application/json" } -Body "${jsonPayload}"`);
}
run();
