import { streamText, type UIMessage, convertToModelMessages } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const openaiClient = createOpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
});

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const modelInstance = openaiClient('gpt-5.1');
  console.log('[API] Using model ID:', modelInstance.modelId);
  console.log('[API] API Key present:', !!process.env.EXPO_PUBLIC_OPENAI_API_KEY);
  console.log('[API] Received messages:', JSON.stringify(messages, null, 2));

  const result = streamText({
    model: modelInstance,
    messages: convertToModelMessages(messages),
    maxTokens: 16000,
    temperature: 0.7,
    topP: 1,
  });

  return result.toUIMessageStreamResponse({
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'none',
    },
  });
}
