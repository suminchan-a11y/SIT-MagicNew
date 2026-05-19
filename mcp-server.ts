/**
 * SIT Magic MCP Server
 *
 * A read-only skill library for AI agents. Exposes SIT's skills (instruction sets),
 * knowledge docs (brand, strategy, FoC), and synthetic personas via MCP tools.
 *
 * All tools are GETs — zero compute, agents bring their own LLM.
 * All content is fetched over HTTP from the deployed site — no repo clone needed.
 *
 * Setup (one-time):
 *   curl -O https://sit-magic.pages.dev/mcp/mcp-server.ts
 *   curl -O https://sit-magic.pages.dev/mcp/package.json
 *   npm install
 *
 * Add to your MCP config:
 *   {
 *     "mcpServers": {
 *       "sit-magic": {
 *         "command": "npx",
 *         "args": ["tsx", "/path/to/mcp-server.ts"]
 *       }
 *     }
 *   }
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));

const DEPLOYED_BASE = 'https://sit-magic.pages.dev';

async function fetchDoc(path: string): Promise<string> {
  // path looks like /docs/brand.md or /data/personas/foo.json
  // Try local filesystem first (repo dev), then fall back to deployed site (any environment)
  const candidates = [
    join(ROOT, 'public', path),
    join(ROOT, path.replace(/^\//, '')),
  ];
  for (const candidate of candidates) {
    try {
      return await readFile(candidate, 'utf8');
    } catch {
      // try next
    }
  }
  const res = await fetch(`${DEPLOYED_BASE}${path}`);
  if (res.ok) return res.text();
  throw new Error(`File not found for path: ${path}`);
}

// ── Assets ─────────────────────────────────────────────────────────────────────

// Embedded base64 so the logo loads in any environment (Figma, Claude, CI, remote MCP hosts)
// without depending on the local filesystem or a live deployment URL.
const EMBEDDED_ASSETS: Record<string, { mimeType: string; data: string }> = {
  '/images/brand-playbook/sit-logo.png': {
    mimeType: 'image/png',
    data: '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',
  },
};

const ASSETS_CATALOGUE = [
  {
    id: 'sit-logo',
    name: 'SIT Primary Logo',
    description: 'Full-colour SIT logomark + wordmark. PNG with transparency. Use for all branded applications.',
    path: '/images/brand-playbook/sit-logo.png',
    mimeType: 'image/png',
  },
];

async function fetchAsset(path: string, mimeType: string): Promise<string> {
  // 1. Try local filesystem (repo dev environment)
  const candidates = [
    join(ROOT, 'public', path),
    join(ROOT, path.replace(/^\//, '')),
  ];
  for (const candidate of candidates) {
    try {
      const buf = await readFile(candidate);
      return `data:${mimeType};base64,${buf.toString('base64')}`;
    } catch {
      // try next
    }
  }
  // 2. Use embedded base64 — guaranteed to work in any environment
  const embedded = EMBEDDED_ASSETS[path];
  if (embedded) return `data:${embedded.mimeType};base64,${embedded.data}`;
  throw new Error(`Asset not found for path: ${path}`);
}

// ── Skills ─────────────────────────────────────────────────────────────────────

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

// ── Knowledge ──────────────────────────────────────────────────────────────────

const KNOWLEDGE_CATALOGUE = [
  { id: 'u4i',              name: 'University for Industry',    path: '/docs/u4i.md' },
  { id: 'foc',              name: 'Future of Communications',   path: '/docs/foc.md' },
  { id: 'brand',            name: 'Our Brand',                  path: '/docs/brand.md' },
  { id: 'foc-findings',     name: 'FoC Detailed Findings',      path: '/docs/foc/findings.md' },
  { id: 'brand-voice',      name: 'Brand Voice',                path: '/docs/brand/voice.md' },
  { id: 'brand-terminology',name: 'Brand Terminology',          path: '/docs/brand/terminology.md' },
];

// ── Personas ───────────────────────────────────────────────────────────────────

const PERSONAS_CATALOGUE = [
  {
    id: 'cet-cautious-explorer',
    cohort: 'CET',
    name: 'The Cautious Explorer',
    kicker: 'Open to returning to study but needs the website itself to do the convincing — because they wouldn\'t know where else to look.',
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

// ── Server ─────────────────────────────────────────────────────────────────────

const server = new Server(
  { name: 'sit-magic', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'list_assets',
      description: 'List available SIT brand asset files (logos, marks). Returns ID, name, and description for each asset.',
      inputSchema: { type: 'object' as const, properties: {}, required: [] },
    },
    {
      name: 'get_asset',
      description: 'Get a SIT brand asset as a base64 data URL (suitable for embedding in HTML <img src="...">, CSS, or passing to image tools). Call list_assets first to see available IDs.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: {
            type: 'string',
            description: 'Asset ID from list_assets (e.g. "sit-logo")',
          },
        },
        required: ['id'],
      },
    },
    {
      name: 'list_skills',
      description:
        'List available SIT skill instruction sets. Skills are markdown files that tell an agent how to perform a task — e.g. voice checking, tone calibration, compliance checking.',
      inputSchema: { type: 'object' as const, properties: {}, required: [] },
    },
    {
      name: 'get_skill',
      description:
        'Get the full instruction set for a SIT skill. The agent reads the file and performs the task using its own LLM — no compute happens server-side.',
      inputSchema: {
        type: 'object' as const,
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
      inputSchema: { type: 'object' as const, properties: {}, required: [] },
    },
    {
      name: 'get_knowledge',
      description: 'Get the full content of a SIT knowledge document.',
      inputSchema: {
        type: 'object' as const,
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
      inputSchema: { type: 'object' as const, properties: {}, required: [] },
    },
    {
      name: 'get_persona',
      description:
        'Get the full blueprint for a SIT synthetic persona: goals, barriers, motivations, lived experience, behavioural spiral, and more.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: {
            type: 'string',
            description: 'Persona ID from list_personas (e.g. "cet-pragmatic-upgrader")',
          },
        },
        required: ['id'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const arg = args as Record<string, string> | undefined;

  try {
    switch (name) {
      case 'list_assets':
        return {
          content: [{ type: 'text', text: JSON.stringify(ASSETS_CATALOGUE.map(({ id, name, description, mimeType }) => ({ id, name, description, mimeType })), null, 2) }],
        };

      case 'get_asset': {
        const id = arg?.id ?? '';
        const entry = ASSETS_CATALOGUE.find(a => a.id === id);
        if (!entry) {
          return {
            content: [{ type: 'text', text: `Asset not found: ${id}. Use list_assets to see available options.` }],
            isError: true,
          };
        }
        const dataUrl = await fetchAsset(entry.path, entry.mimeType);
        return { content: [{ type: 'text', text: dataUrl }] };
      }

      case 'list_skills':
        return { content: [{ type: 'text', text: JSON.stringify(SKILLS_CATALOGUE, null, 2) }] };

      case 'get_skill': {
        const id = arg?.id ?? '';
        const entry = SKILLS_CATALOGUE.find(s => s.id === id);
        if (!entry) {
          return {
            content: [{ type: 'text', text: `Skill not found: ${id}. Use list_skills to see available options.` }],
            isError: true,
          };
        }
        const content = await fetchDoc(`/docs/tools/${id}.md`);
        return { content: [{ type: 'text', text: content }] };
      }

      case 'list_knowledge':
        return {
          content: [{ type: 'text', text: JSON.stringify(KNOWLEDGE_CATALOGUE.map(({ id, name }) => ({ id, name })), null, 2) }],
        };

      case 'get_knowledge': {
        const id = arg?.id ?? '';
        const entry = KNOWLEDGE_CATALOGUE.find(d => d.id === id);
        if (!entry) {
          return {
            content: [{ type: 'text', text: `Knowledge doc not found: ${id}. Use list_knowledge to see available options.` }],
            isError: true,
          };
        }
        const content = await fetchDoc(entry.path);
        return { content: [{ type: 'text', text: content }] };
      }

      case 'list_personas':
        return { content: [{ type: 'text', text: JSON.stringify(PERSONAS_CATALOGUE, null, 2) }] };

      case 'get_persona': {
        const id = arg?.id ?? '';
        const entry = PERSONAS_CATALOGUE.find(p => p.id === id);
        if (!entry) {
          return {
            content: [{ type: 'text', text: `Persona not found: ${id}. Use list_personas to see available options.` }],
            isError: true,
          };
        }
        const content = await fetchDoc(`/data/personas/${id}.json`);
        return { content: [{ type: 'text', text: content }] };
      }

      default:
        return {
          content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  } catch (err) {
    return {
      content: [{ type: 'text', text: `Server error: ${String(err)}` }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
