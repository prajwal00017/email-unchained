import { NextRequest, NextResponse } from 'next/server';
import { processEvent } from '@/lib/engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Basic validation
    if (!body.event_name) {
      return NextResponse.json({ error: 'event_name is required' }, { status: 400 });
    }

    const { event_name, recipient_email, payload } = body;

    // Process event asynchronously so we don't block the response
    // In a production system, you'd use a message queue (like SQS or BullMQ) here.
    // For this assignment, we'll await it or fire-and-forget.
    // Let's await it so we can see errors in the server logs easily, 
    // or return a 200 immediately.
    
    // We will await it for simplicity in this demo.
    await processEvent(event_name, recipient_email || null, payload || {});

    return NextResponse.json({ success: true, message: 'Event processed' });
  } catch (error: any) {
    console.error('API /api/events error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
