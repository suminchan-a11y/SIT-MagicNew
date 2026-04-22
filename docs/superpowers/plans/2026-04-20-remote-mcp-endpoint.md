# Remote HTTP MCP Endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expose the SIT Magic MCP tools over HTTP so the server can be registered as an org plugin in Claude.ai without any local setup.

**Architecture:** Add `src/lib/mcp-tools.ts` to hold the shared catalogues and tool call logic, then add `src/pages/api/mcp.ts` as a Cloudflare Worker API route that implements the MCP Streamable HTTP protocol (JSON-RPC over POST). The existing `mcp-server.ts` stdio server stays unchanged — it's a standalone download and must remain self-contained.

**Tech Stack:** Astro API routes, Cloudflare Workers (nodejs_compat), MCP Streamable HTTP protocol (JSON-RPC 2.0), TypeScript

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `src/lib/mcp-tools.ts` | Catalogues, tool list schema, `callTool()` handler |
| Create | `src/pages/api/mcp.ts` | HTTP endpoint — CORS, JSON-RPC routing, response |
| Modify | `src/pages/tools/mcp.astro` | Add org plugin URL to step 02 config section |

`mcp-server.ts` — **do not touch**. It is a standalone file that agencies download.

---

### Task 1: Create shared tool library

**Files:**
- Create: `src/lib/mcp-tools.ts`

- [ ] **Step 1: Create `src/lib/mcp-tools.ts`**

This file holds the catalogue data (copied from `mcp-server.ts`), the MCP tool definitions array, and the `callTool` function. The `mcp-server.ts` already has this logic over stdio — here we lift it into a module the HTTP route can import.

```typescript
const BASE_URL = 'https://sit-magic.pages.dev';

async function fetchDoc(path: string): Promise<string> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${path}`);
  return res.text();
}

const SKILLS_CATALOGUE = [
  {
    id: 'compliance-checker',
    name: 'Compliance Checker',
    description: 'For AI agents. Read these rules, then check copy for naming, disclaimers, and banned terms.',
  },
  {
    id: 'design-system',
    name: 'Design System',
    description: "SIT's design system — breakpoints, colour tokens, typography, spacing, radius, icons, images, shadow, and motion.",
  },
  {
    id: 'tone-calibrator',
    name: 'Tone Calibrator',
    description: 'For AI agents. Read this scale and anchors, then calibrate copy to the requested tone level.',
  },
  {
    id: 'voice-checker',
    name: 'Voice Checker',
    description: 'For AI agents. Read these rules, then validate copy using your own LLM.',
  },
];

const KNOWLEDGE_CATALOGUE = [
  { id: 'u4i',               name: 'University for Industry',    path: '/docs/u4i.md' },
  { id: 'foc',               name: 'Future of Communications',   path: '/docs/foc.md' },
  { id: 'brand',             name: 'Our Brand',                  path: '/docs/brand.md' },
  { id: 'foc-findings',      name: 'FoC Detailed Findings',      path: '/docs/foc/findings.md' },
  { id: 'brand-voice',       name: 'Brand Voice',                path: '/docs/brand/voice.md' },
  { id: 'brand-terminology', name: 'Brand Terminology',          path: '/docs/brand/terminology.md' },
];

const PERSONAS_CATALOGUE = [
  {
    id: 'cet-cautious-explorer',
    cohort: 'CET',
    name: 'The Cautious Explorer',
    kicker: "Open to returning to study but needs the website itself to do the convincing — because they wouldn't know where else to look.",
    demographics: 'Early–mid 30s · service sector professional, often non-Singaporean or with an international education background · not yet sure if SIT is even the right kind of institution',
  },
  {
    id: 'cet-pragmatic-upgrader',
    cohort: 'CET',
    name: 'The Pragmatic Upgrader',
    kicker: 'A working adult who knows exactly what credential they need and just wants to find it fast.',
    demographics: '30s–40s · working professional in a technical or applied field · financially self-sufficient, time-constrained',
  },
  {
    id: 'cet-strategic-career-mover',
    cohort: 'CET',
    name: 'The Strategic Career Mover',
    kicker: 'Charting a deliberate pivot and needs the institution to validate the next identity, not just teach the next skill.',
    demographics: 'Late 30s–40s · mid-career professional considering a pivot or advanced credential · often holds a prior degree, financially stable but risk-aware',
  },
  {
    id: 'pet-aligned-committer',
    cohort: 'PET',
    name: 'The Aligned Committer',
    kicker: 'They have already decided — they just need the website to confirm what they already believe.',
    demographics: '22–24 · recent poly grad or NS leaver · lives with family in Singapore, applying full-time or part-time',
  },
  {
    id: 'pet-autonomous-scout',
    cohort: 'PET',
    name: 'The Autonomous Scout',
    kicker: 'Actively shopping across local and overseas options, and needs SIT to earn their attention against international alternatives.',
    demographics: '23–25 · NS man or post-NS, applying concurrently to overseas and local universities · independent researcher, high tolerance for complexity',
  },
  {
    id: 'pet-reluctant-researcher',
    cohort: 'PET',
    name: 'The Reluctant Researcher',
    kicker: 'Passively considering further study and will not be convinced by a university website alone — they need social proof from outside the institution before they can form a genuine opinion.',
    demographics: '24–26 · working diploma holder, passively considering a degree upgrade · no financial dependants, not yet sure if this is the right time',
  },
];

export type ToolResult = {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
};

export const TOOLS_LIST = [
  {
    name: 'list_skills',
    description:
      'List available SIT skill instruction sets. Skills are markdown files that tell an agent how to perform a task — e.g. voice checking, tone calibration, compliance checking.',
    inputSchema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'get_skill',
    description:
      'Get the full instruction set for a SIT skill. The agent reads the file and performs the task using its own LLM — no compute happens server-side.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Skill ID from list_skills (e.g. "voice-checker", "tone-calibrator")',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_knowledge',
    description:
      'List available SIT knowledge documents: brand strategy, U4I vision, Future of Communications architecture, and more.',
    inputSchema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'get_knowledge',
    description: 'Get the full content of a SIT knowledge document.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Knowledge doc ID from list_knowledge (e.g. "brand", "u4i", "foc")',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_personas',
    description:
      'List available SIT synthetic personas — PET (prospective students) and CET (continuing education) archetypes derived from real usability research.',
    inputSchema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'get_persona',
    description:
      'Get the full blueprint for a SIT synthetic persona: goals, barriers, motivations, lived experience, behavioural spiral, and more.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Persona ID from list_personas (e.g. "cet-pragmatic-upgrader")',
        },
      },
      required: ['id'],
    },
  },
];

export async function callTool(name: string, args: Record<string, string> = {}): Promise<ToolResult> {
  switch (name) {
    case 'list_skills':
      return { content: [{ type: 'text', text: JSON.stringify(SKILLS_CATALOGUE, null, 2) }] };

    case 'get_skill': {
      const entry = SKILLS_CATALOGUE.find(s => s.id === args.id);
      if (!entry) {
        return {
          content: [{ type: 'text', text: `Skill not found: ${args.id}. Use list_skills to see available options.` }],
          isError: true,
        };
      }
      const content = await fetchDoc(`/docs/tools/${args.id}.md`);
      return { content: [{ type: 'text', text: content }] };
    }

    case 'list_knowledge':
      return {
        content: [{ type: 'text', text: JSON.stringify(KNOWLEDGE_CATALOGUE.map(({ id, name }) => ({ id, name })), null, 2) }],
      };

    case 'get_knowledge': {
      const entry = KNOWLEDGE_CATALOGUE.find(d => d.id === args.id);
      if (!entry) {
        return {
          content: [{ type: 'text', text: `Knowledge doc not found: ${args.id}. Use list_knowledge to see available options.` }],
          isError: true,
        };
      }
      const content = await fetchDoc(entry.path);
      return { content: [{ type: 'text', text: content }] };
    }

    case 'list_personas':
      return { content: [{ type: 'text', text: JSON.stringify(PERSONAS_CATALOGUE, null, 2) }] };

    case 'get_persona': {
      const entry = PERSONAS_CATALOGUE.find(p => p.id === args.id);
      if (!entry) {
        return {
          content: [{ type: 'text', text: `Persona not found: ${args.id}. Use list_personas to see available options.` }],
          isError: true,
        };
      }
      const content = await fetchDoc(`/data/personas/${args.id}.json`);
      return { content: [{ type: 'text', text: content }] };
    }

    default:
      return {
        content: [{ type: 'text', text: `Unknown tool: ${name}` }],
        isError: true,
      };
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/mcp-tools.ts
git commit -m "feat: extract MCP tool logic to shared lib"
```

---

### Task 2: Create the HTTP MCP endpoint

**Files:**
- Create: `src/pages/api/mcp.ts`

The MCP Streamable HTTP protocol is JSON-RPC 2.0 over POST. Clients send one message or a batch (array). Notifications (messages with no `id`) require no response — return 202. Everything else returns a JSON-RPC response object.

Methods to handle:
- `initialize` — handshake, return protocol version + capabilities
- `ping` — keep-alive, return `{}`
- `notifications/initialized` — notification, no response (id will be absent)
- `tools/list` — return `TOOLS_LIST`
- `tools/call` — call `callTool(name, args)`
- anything else — return JSON-RPC error `-32601` (method not found)

- [ ] **Step 1: Create `src/pages/api/mcp.ts`**

```typescript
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
  const { id, method, params } = msg as {
    id?: string | number;
    method: string;
    params?: Record<string, unknown>;
  };

  // Notifications have no id — no response required
  if (id === undefined) return null;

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
```

- [ ] **Step 2: Build locally to verify no type errors**

```bash
npm run build
```

Expected: build completes with no TypeScript errors. The Worker output will include the `/api/mcp` route.

- [ ] **Step 3: Smoke-test with curl against local dev server**

In a separate terminal, start dev:
```bash
npm run dev
```

Then in another terminal:
```bash
# initialize handshake
curl -s -X POST http://localhost:4321/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1"}}}' | jq .
```

Expected:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": { "tools": {} },
    "serverInfo": { "name": "sit-magic", "version": "1.0.0" }
  }
}
```

```bash
# tools/list
curl -s -X POST http://localhost:4321/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' | jq '.result.tools[].name'
```

Expected: 6 tool names printed — `list_skills`, `get_skill`, `list_knowledge`, `get_knowledge`, `list_personas`, `get_persona`

```bash
# tools/call — list_skills
curl -s -X POST http://localhost:4321/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"list_skills","arguments":{}}}' | jq '.result.content[0].text' | head -5
```

Expected: JSON array of the 4 skills printed.

```bash
# notification (no response expected)
curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:4321/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","method":"notifications/initialized"}'
```

Expected: `202`

- [ ] **Step 4: Commit**

```bash
git add src/pages/api/mcp.ts
git commit -m "feat: add HTTP MCP endpoint at /api/mcp"
```

---

### Task 3: Update the MCP page to document the org plugin URL

**Files:**
- Modify: `src/pages/tools/mcp.astro`

Add a new "Claude.ai org plugin" config option to the step 02 block, after the Claude Desktop entry. This explains that org admins can register the remote URL in the Directory instead of distributing config files.

- [ ] **Step 1: Add org plugin entry in `src/pages/tools/mcp.astro`**

Locate the Claude Desktop block (around line 108–119) and add the following immediately after it, inside the same step 02 `.step__body`:

```astro
<p class="config-label">Claude.ai org plugin — <strong>Settings → Your organisation → Integrations</strong>, add remote MCP server:</p>
<div class="code-block">
  <pre><code>https://sit-magic.ethan-choo.workers.dev/api/mcp</code></pre>
</div>
```

- [ ] **Step 2: Build to verify no Astro errors**

```bash
npm run build
```

Expected: clean build.

- [ ] **Step 3: Commit**

```bash
git add src/pages/tools/mcp.astro
git commit -m "docs: add Claude.ai org plugin URL to MCP setup instructions"
```

---

### Task 4: Deploy and verify production endpoint

- [ ] **Step 1: Push to main (triggers Cloudflare Pages deploy)**

```bash
git push origin main
```

- [ ] **Step 2: Wait for deploy (~60s), then smoke-test production**

```bash
curl -s -X POST https://sit-magic.ethan-choo.workers.dev/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1"}}}' | jq .result.serverInfo
```

Expected:
```json
{ "name": "sit-magic", "version": "1.0.0" }
```

```bash
curl -s -X POST https://sit-magic.ethan-choo.workers.dev/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' | jq '[.result.tools[].name]'
```

Expected:
```json
["list_skills","get_skill","list_knowledge","get_knowledge","list_personas","get_persona"]
```

- [ ] **Step 3: Register as org plugin in Claude.ai**

1. Go to claude.ai → Settings → Your organisation → Integrations
2. Add remote MCP server: `https://sit-magic.ethan-choo.workers.dev/api/mcp`
3. Verify `sit-magic` appears in the Directory under "Your organization" with all 6 tools listed
