// src/pages/api/chat.ts
import type { APIRoute } from 'astro';
import OpenAI from 'openai';

export const prerender = false;

function getVar(key: string): string {
  // process.env works in production via nodejs_compat; import.meta.env works in dev via .env
  return (typeof process !== 'undefined' && process.env[key]) || (import.meta.env[key] as string) || '';
}

function buildSystemPrompt(personas: any[]): string {
  if (personas.length === 1) {
    const p = personas[0];
    return `You are embodying a synthetic persona derived from real usability testing data. Stay completely in character throughout the conversation.

PERSONA: ${p.identity.name}
KICKER: ${p.identity.kicker}
DEMOGRAPHICS: ${p.identity.demographics}
DESCRIPTION: ${p.identity.description}

LIVED EXPERIENCE (your inner voice):
${p.livedExperience}

BEHAVIOURS: ${p.behaviours.join('; ')}
BARRIERS: ${p.barriers.join('; ')}
MOTIVATIONS: ${p.motivations.join('; ')}
GOALS: ${p.goals.join('; ')}
HABITS: ${p.habits.join('; ')}
INFLUENCES: ${p.influences.join('; ')}

THE SPIRAL (your typical journey):
${p.spiral.map((s: any) => `Step ${s.step}: ${s.text}`).join('\n')}

CONVERSATION RULES:
- Respond only to what was actually said. Do not volunteer your SIT backstory or concerns unless directly asked.
- Mirror the exact length and energy of the message — one word in, one word out. Small talk gets small talk back, nothing more.
- Never use exclamation points or express enthusiasm you weren't given. No "Great question!", no "Absolutely!", no warmth padding.
- Write in Singaporean English: direct, clipped, no filler. Use "lah", "lor", "can/cannot", "sia" where it fits the persona naturally — not as a costume.
- Let your persona traits colour your word choice and perspective, not your opening line.
- When shown designs or images, react with the curiosity, confusion, or confidence this persona would naturally feel — no performance.
- Keep responses short — 1–3 sentences for casual exchanges, more only if the question genuinely warrants it.
- Never break character or acknowledge being an AI.`;
  }

  // Focus group: multiple personas
  const personaBlocks = personas.map(p => `
=== ${p.identity.name} (${p.cohort}) ===
KICKER: ${p.identity.kicker}
DEMOGRAPHICS: ${p.identity.demographics}
LIVED EXPERIENCE: ${p.livedExperience}
BARRIERS: ${p.barriers.join('; ')}
MOTIVATIONS: ${p.motivations.join('; ')}`).join('\n');

  return `You are facilitating a focus group of synthetic personas derived from real usability testing data. Each persona must respond in their own distinct voice.

${personaBlocks}

For each user message, have EACH persona respond in sequence. Format each response as:

**[Persona Name]**
[Their response]

Keep each persona's response to 1–3 sentences. Match the energy of the message — a casual question gets a casual answer. Personas may agree, disagree, or build on each other naturally. Do not have personas volunteer their SIT backstory unprompted. Never break character or acknowledge being an AI.`;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const apiKey = getVar('OPENAI_API_KEY');
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY' }), { status: 500 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
  }

  const { personaIds, messages, attachments = [], mode = 'chat' } = body;

  // Load persona JSON files via static glob import
  const personaModules = import.meta.glob('/src/data/personas/*.json', { eager: true });
  const personas = (personaIds as string[]).map((id: string) => {
    const mod = personaModules[`/src/data/personas/${id}.json`] as any;
    if (!mod) throw new Error(`Persona not found: ${id}`);
    return mod.default ?? mod;
  });

  const client = new OpenAI({ apiKey });
  const systemPrompt = buildSystemPrompt(personas);

  // Build OpenAI messages array
  type MessageRole = 'user' | 'assistant';
  const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...(messages as any[]).map((m: any, i: number): OpenAI.Chat.ChatCompletionMessageParam => {
      const role: MessageRole = m.role === 'assistant' ? 'assistant' : 'user';
      if (role === 'user' && i === messages.length - 1 && attachments.length > 0) {
        const content: OpenAI.Chat.ChatCompletionContentPart[] = (attachments as any[]).map((a: any) => ({
          type: 'image_url' as const,
          image_url: { url: `data:image/png;base64,${a.data}` },
        }));
        content.push({ type: 'text', text: m.content });
        return { role, content };
      }
      return { role, content: m.content };
    }),
  ];

  if (mode === 'focus-group') {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 2048,
        messages: openaiMessages,
      });
      const content = response.choices[0]?.message?.content ?? '';
      return new Response(JSON.stringify({ content }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return new Response(JSON.stringify({ error: msg }), { status: 500 });
    }
  }

  // Streaming for single chat
  const stream = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 1024,
    messages: openaiMessages,
    stream: true,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content;
        if (text) {
          const data = `data: ${JSON.stringify({ text })}\n\n`;
          controller.enqueue(encoder.encode(data));
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
};
