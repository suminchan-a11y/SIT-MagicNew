import type { APIRoute } from 'astro';
import { TOOLS_LIST, callTool } from '../../lib/mcp-tools';

export const prerender = false;

const CORS: HeadersInit = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, mcp-session-id',
};

export const OPTIONS: APIRoute = () =>
  new Response(null, { status: 204, headers: CORS });

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
  }

  const messages = Array.isArray(body) ? body : [body];
  const responses: unknown[] = [];

  for (const msg of messages) {
    const r = await handle(msg);
    if (r !== null) responses.push(r);
  }

  if (responses.length === 0) return new Response(null, { status: 202, headers: CORS });
  const result = Array.isArray(body) ? responses : responses[0];
  return json(result, 200);
};

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

async function handle(msg: Record<string, unknown>): Promise<unknown> {
  if (typeof msg !== 'object' || msg === null) return null;

  const { id, method, params } = msg as {
    id?: string | number;
    method: string;
    params?: Record<string, unknown>;
  };

  // Notifications have no id — no response required
  if (id == null) return null;

  try {
    switch (method) {
      case 'initialize':
        return {
          jsonrpc: '2.0', id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'sit-magic', version: '1.0.0' },
          },
        };

      case 'ping':
        return { jsonrpc: '2.0', id, result: {} };

      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: TOOLS_LIST } };

      case 'tools/call': {
        const { name, arguments: args = {} } = (params ?? {}) as {
          name: string;
          arguments?: Record<string, string>;
        };
        const result = await callTool(name, args);
        return { jsonrpc: '2.0', id, result };
      }

      default:
        return {
          jsonrpc: '2.0', id,
          error: { code: -32601, message: `Method not found: ${method}` },
        };
    }
  } catch (err) {
    return {
      jsonrpc: '2.0', id,
      error: { code: -32603, message: String(err) },
    };
  }
}
