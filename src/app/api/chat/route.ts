import { streamText, convertToModelMessages } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    console.log("Chat payload received:", JSON.stringify(payload, null, 2));
    const { messages } = payload;

    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: 'You are an expert email copywriter and marketing assistant. Help the user draft, rewrite, and optimize email templates. Provide clear, concise, and professional copy. If asked to use variables, format them like {{variable.name}}.',
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error('AI Chat Error:', error);
    return new Response(error.message || 'Error generating response', { status: 500 });
  }
}
