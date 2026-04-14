// src/pages/api/title.ts
import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';

export const prerender = false;

function getEnv(locals: App.Locals) {
  return (locals as any).runtime?.env ?? import.meta.env;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getEnv(locals);
  const apiKey: string = env.ANTHROPIC_API_KEY ?? '';
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Missing ANTHROPIC_API_KEY' }), { status: 500 });
  }

  const { messages, type } = await request.json() as {
    messages: { role: string; content: string }[];
    type: 'title' | 'description';
  };

  const client = new Anthropic({ apiKey });

  const prompt = type === 'title'
    ? `Based on this conversation, generate a 3–5 word title that captures the topic. No quotes, no punctuation at the end. Just the title.\n\nConversation:\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}`
    : `Based on this conversation, write a single sentence (max 20 words) describing what was discussed and any key insights that emerged.\n\nConversation:\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}`;

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 64,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = (response.content[0] as any).text.trim();
  return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } });
};
