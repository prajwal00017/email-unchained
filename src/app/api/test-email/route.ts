import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { renderTemplate } from '@/lib/engine';

export async function POST(req: NextRequest) {
  try {
    const { to, subject, html, payload, template_id } = await req.json();

    if (!to || !subject || !html) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const renderedSubject = renderTemplate(subject, payload || {});
    const renderedHtml = renderTemplate(html, payload || {});

    const result = await sendEmail(to, renderedSubject, renderedHtml);

    if (result.success) {
      // Log the test email to the database so it appears on the dashboard
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
      
      await supabase.from('email_logs').insert({
        recipient_email: to,
        status: 'sent',
        template_id: template_id || null,
        error_message: null
      });

      return NextResponse.json({ success: true });
    } else {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
      
      await supabase.from('email_logs').insert({
        recipient_email: to,
        status: 'error',
        template_id: template_id || null,
        error_message: result.error
      });

      return NextResponse.json({ error: result.error }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Test email error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
