// src/pages/api/title.ts
import type { APIRoute } from 'astro';
import OpenAI from 'openai';

export const prerender = false;

function getVar(key: string): string {
  return (typeof process !== 'undefined' && process.env[key]) || (import.meta.env[key] as string) || '';
}

export const POST: APIRoute = async ({ request, locals }) => {
  const apiKey = getVar('OPENAI_API_KEY');
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY' }), { status: 500 });
  }

  const { messages, type } = await request.json() as {
    messages: { role: string; content: string }[];
    type: 'title' | 'description';
  };

  const client = new OpenAI({ apiKey });

  const prompt = type === 'title'
    ? `Based on this conversation, generate a 3–5 word title that captures the topic. No quotes, no punctuation at the end. Just the title.\n\nConversation:\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}`
    : `Based on this conversation, write a single sentence (max 20 words) describing what was discussed and any key insights that emerged.\n\nConversation:\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 64,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = (response.choices[0].message.content ?? '').trim();
  return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } });
};
