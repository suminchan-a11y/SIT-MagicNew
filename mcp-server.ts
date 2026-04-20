/**
 * SIT Magic MCP Server
 *
 * A read-only skill library for AI agents. Exposes SIT's skills (instruction sets),
 * knowledge docs (brand, strategy, FoC), and synthetic personas via MCP tools.
 *
 * All tools are GETs — zero compute, agents bring their own LLM.
 *
 * Usage in Claude Code / Cursor / Codex:
 *   Add to mcpServers config:
 *   {
 *     "sit-magic": {
 *       "command": "npx",
 *       "args": ["tsx", "/path/to/sit-magic/mcp-server.ts"]
 *     }
 *   }
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Helpers ────────────────────────────────────────────────────────────────────

function absPath(...parts: string[]): string {
  return path.join(__dirname, ...parts);
}

function readFile(...parts: string[]): string {
  return fs.readFileSync(absPath(...parts), 'utf-8');
}

function exists(...parts: string[]): boolean {
  return fs.existsSync(absPath(...parts));
}

/** Extract the first H1 title from a markdown file. */
function extractTitle(content: string): string {
  const line = content.split('\n').find(l => l.startsWith('# '));
  return line ? line.replace(/^# /, '').split('—')[0].trim() : '';
}

/** Extract the first blockquote description from a markdown file. */
function extractDescription(content: string): string {
  const line = content.split('\n').find(l => l.startsWith('> '));
  return line ? line.replace(/^> /, '').trim() : '';
}

// ── Skills ─────────────────────────────────────────────────────────────────────

function listSkills() {
  const dir = absPath('docs/tools');
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .sort()
    .map(f => {
      const content = fs.readFileSync(path.join(dir, f), 'utf-8');
      return {
        id: f.replace('.md', ''),
        name: extractTitle(content),
        description: extractDescription(content),
      };
    });
}

// ── Knowledge ──────────────────────────────────────────────────────────────────

const KNOWLEDGE_CATALOGUE = [
  { id: 'u4i', name: 'University for Industry', path: 'docs/u4i.md' },
  { id: 'foc', name: 'Future of Communications', path: 'docs/foc.md' },
  { id: 'brand', name: 'Our Brand', path: 'docs/brand.md' },
  { id: 'foc-findings', name: 'FoC Detailed Findings', path: 'docs/foc/findings.md' },
  { id: 'brand-voice', name: 'Brand Voice', path: 'docs/brand/voice.md' },
  { id: 'brand-terminology', name: 'Brand Terminology', path: 'docs/brand/terminology.md' },
];

function listKnowledge() {
  return KNOWLEDGE_CATALOGUE.map(doc => ({
    id: doc.id,
    name: doc.name,
    available: exists(doc.path),
  }));
}

function getKnowledge(id: string): { content: string; error?: string } {
  const doc = KNOWLEDGE_CATALOGUE.find(d => d.id === id);
  if (!doc) return { content: '', error: `Knowledge doc not found: ${id}` };
  if (!exists(doc.path)) return { content: '', error: `Knowledge doc not yet available: ${id}` };
  return { content: readFile(doc.path) };
}

// ── Personas ───────────────────────────────────────────────────────────────────

function listPersonas() {
  const dir = absPath('src/data/personas');
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .sort()
    .map(f => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'));
      return {
        id: f.replace('.json', ''),
        cohort: data.cohort ?? '',
        name: data.identity?.name ?? f,
        kicker: data.identity?.kicker ?? '',
        demographics: data.identity?.demographics ?? '',
      };
    });
}

function getPersona(id: string): { content: string; error?: string } {
  const filePath = absPath('src/data/personas', `${id}.json`);
  if (!fs.existsSync(filePath)) return { content: '', error: `Persona not found: ${id}` };
  return { content: fs.readFileSync(filePath, 'utf-8') };
}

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
        return { content: [{ type: 'text', text: JSON.stringify(listSkills(), null, 2) }] };

      case 'get_skill': {
        const id = arg?.id ?? '';
        const filePath = absPath('docs/tools', `${id}.md`);
        if (!fs.existsSync(filePath)) {
          return {
            content: [{ type: 'text', text: `Skill not found: ${id}. Use list_skills to see available options.` }],
            isError: true,
          };
        }
        return { content: [{ type: 'text', text: readFile('docs/tools', `${id}.md`) }] };
      }

      case 'list_knowledge':
        return { content: [{ type: 'text', text: JSON.stringify(listKnowledge(), null, 2) }] };

      case 'get_knowledge': {
        const id = arg?.id ?? '';
        const result = getKnowledge(id);
        if (result.error) {
          return {
            content: [{ type: 'text', text: `${result.error}. Use list_knowledge to see available options.` }],
            isError: true,
          };
        }
        return { content: [{ type: 'text', text: result.content }] };
      }

      case 'list_personas':
        return { content: [{ type: 'text', text: JSON.stringify(listPersonas(), null, 2) }] };

      case 'get_persona': {
        const id = arg?.id ?? '';
        const result = getPersona(id);
        if (result.error) {
          return {
            content: [{ type: 'text', text: `${result.error}. Use list_personas to see available options.` }],
            isError: true,
          };
        }
        return { content: [{ type: 'text', text: result.content }] };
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
