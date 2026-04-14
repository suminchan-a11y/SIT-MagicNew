// src/pages/api/figma-screenshot.ts
import type { APIRoute } from 'astro';

export const prerender = false;

function getEnv(locals: App.Locals) {
  return (locals as any).runtime?.env ?? import.meta.env;
}

function parseFigmaUrl(url: string): { fileKey: string; nodeId: string } | null {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    const designIdx = parts.indexOf('design');
    if (designIdx === -1) return null;
    const fileKey = parts[designIdx + 1];
    const nodeIdParam = parsed.searchParams.get('node-id');
    if (!fileKey || !nodeIdParam) return null;
    // Convert "123-456" → "123:456"
    const nodeId = nodeIdParam.replace(/-/g, ':');
    return { fileKey, nodeId };
  } catch {
    return null;
  }
}

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getEnv(locals);
  const token: string = env.FIGMA_ACCESS_TOKEN ?? '';
  if (!token) {
    return new Response(JSON.stringify({ error: 'Missing FIGMA_ACCESS_TOKEN' }), { status: 500 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
  }

  const parsed = parseFigmaUrl(body.url ?? '');
  if (!parsed) {
    return new Response(JSON.stringify({ error: 'Invalid Figma URL' }), { status: 400 });
  }

  const { fileKey, nodeId } = parsed;

  const imagesRes = await fetch(
    `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=2`,
    { headers: { 'X-Figma-Token': token } }
  );

  if (!imagesRes.ok) {
    return new Response(JSON.stringify({ error: 'Figma API error', status: imagesRes.status }), { status: 502 });
  }

  const imagesData = await imagesRes.json() as { images: Record<string, string> };
  const imageUrl = imagesData.images[nodeId];
  if (!imageUrl) {
    return new Response(JSON.stringify({ error: 'No image returned for node' }), { status: 404 });
  }

  const pngRes = await fetch(imageUrl);
  if (!pngRes.ok) {
    return new Response(JSON.stringify({ error: 'Failed to fetch PNG' }), { status: 502 });
  }

  const pngBuffer = await pngRes.arrayBuffer();
  const base64 = Buffer.from(pngBuffer).toString('base64');

  return new Response(JSON.stringify({ data: base64, filename: `figma-${nodeId.replace(/:/g, '-')}.png` }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
