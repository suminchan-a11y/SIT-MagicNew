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

const BASE_URL = 'https://sit-magic.pages.dev';

async function fetchDoc(path: string): Promise<string> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${path}`);
  return res.text();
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
