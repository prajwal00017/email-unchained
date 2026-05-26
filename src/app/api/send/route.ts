import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { renderTemplate } from '@/lib/engine';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { template_id, to, payload } = body;

    // 1. Basic validation
    if (!template_id || !to) {
      return NextResponse.json({ error: 'template_id and to are required' }, { status: 400 });
    }

    // Initialize Supabase client securely with Service Role Key to bypass RLS for server-side API
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
       return NextResponse.json({ error: 'Supabase configuration is missing' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 2. Fetch the template from Supabase
    const { data: template, error: templateError } = await supabase
      .from('templates')
      .select('subject, body_html')
      .eq('id', template_id)
      .single();

    if (templateError || !template) {
      console.error('Template fetch error:', templateError);
      return NextResponse.json({ error: 'Template not found or invalid' }, { status: 404 });
    }

    // 3. Render the template with the provided payload
    const renderedSubject = renderTemplate(template.subject, payload || {});
    const renderedHtml = renderTemplate(template.body_html, payload || {});

    // 4. Send the email
    const result = await sendEmail(to, renderedSubject, renderedHtml);

    // 5. Log the email send operation
    if (result.success) {
      await supabase.from('email_logs').insert({
        recipient_email: to,
        status: 'sent',
        template_id: template_id,
        error_message: null
      });

      return NextResponse.json({ success: true, message: 'Email sent successfully' });
    } else {
      await supabase.from('email_logs').insert({
        recipient_email: to,
        status: 'error',
        template_id: template_id,
        error_message: result.error
      });

      return NextResponse.json({ error: result.error }, { status: 500 });
    }
  } catch (error: any) {
    console.error('API /api/send error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
