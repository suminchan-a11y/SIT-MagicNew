# Synthetic Personas Sandbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a password-gated chat interface at `/tools/sandbox` where the SIT team can have 1:1 and focus group conversations with AI-powered synthetic personas derived from usability testing transcripts.

**Architecture:** Astro SSR page handles password auth via middleware cookie check. A client-only React app (`SandboxApp`) manages conversations stored in localStorage. Two Cloudflare Worker API routes proxy requests to Anthropic (streaming SSE for single chat, full response for focus groups) and Figma (screenshot fetch). A CLI script generates persona JSON files from DOCX transcripts using the Anthropic API.

**Tech Stack:** Astro 6, React 19, Tailwind v4, Cloudflare Pages, `@anthropic-ai/sdk`, `mammoth` (DOCX parsing), `framer-motion` (backspace-retype animation), `uuid` (conversation IDs)

---

## File Structure

```
scripts/
  generate-personas.js              ← CLI: reads DOCXs, calls Anthropic, writes persona JSONs

src/
  middleware.ts                     ← password gate for /tools/sandbox
  pages/
    tools/
      sandbox.astro                 ← full-screen light mode shell (SSR, cookie-checked)
    api/
      chat.ts                       ← Cloudflare Worker: Anthropic SSE proxy
      figma-screenshot.ts           ← Cloudflare Worker: Figma screenshot proxy
  components/
    sandbox/
      types.ts                      ← shared TypeScript types (Persona, Conversation, Message)
      storage.ts                    ← localStorage read/write with 50-conv limit
      useConversations.ts           ← React hook: conversations state + CRUD
      useAutoNaming.ts              ← React hook: title/description generation + animation
      PersonaProfile.tsx            ← shared profile detail panel (name, kicker, demographics, sections)
      NewChatModal.tsx              ← full-screen overlay, single-select + profile preview
      FocusGroupModal.tsx           ← full-screen overlay, multi-select + profile preview
      GroupInfoDialog.tsx           ← click-header dialog: title (editable), description, members
      MessageBubble.tsx             ← user and persona message rendering
      FigmaCard.tsx                 ← inline Figma attachment preview card
      TypingIndicator.tsx           ← animated three-dot indicator
      Sidebar.tsx                   ← conversation list + new chat / focus group buttons
      ChatArea.tsx                  ← header + message thread + input
      SandboxApp.tsx                ← root React component (client:only)
  data/
    personas/
      .gitkeep                      ← placeholder until generate-personas.js is run
```

---

### Task 1: Install dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install runtime deps**

```bash
cd /Users/ethan/Documents/Projects/Work/SIT/sit-magic/.worktrees/feature/synthetic-personas
npm install @anthropic-ai/sdk uuid
npm install --save-dev @types/uuid
```

- [ ] **Step 2: Install CLI-only dep**

```bash
npm install mammoth
```

- [ ] **Step 3: Verify installs**

```bash
node -e "require('@anthropic-ai/sdk'); require('mammoth'); require('uuid'); console.log('ok')"
```

Expected: `ok`

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add anthropic sdk, mammoth, uuid deps"
```

---

### Task 2: Shared TypeScript types

**Files:**
- Create: `src/components/sandbox/types.ts`

- [ ] **Step 1: Write types**

```typescript
// src/components/sandbox/types.ts

export type ColorKey = 'red' | 'blue' | 'green' | 'slate';

export interface PersonaIdentity {
  name: string;
  kicker: string;
  description: string;
  demographics: string;
}

export interface SpiralStep {
  step: number;
  text: string;
}

export interface Persona {
  id: string;
  cohort: 'CET' | 'PET';
  initials: string;
  colorKey: ColorKey;
  identity: PersonaIdentity;
  influences: string[];
  livedExperience: string;
  behaviours: string[];
  barriers: string[];
  motivations: string[];
  goals: string[];
  habits: string[];
  spiral: SpiralStep[];
}

export interface Attachment {
  type: 'image' | 'figma';
  data: string;       // base64 PNG
  filename: string;
}

export interface Message {
  role: 'user' | 'assistant';
  personaId?: string; // set on assistant messages
  content: string;
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  type: 'chat' | 'focus-group';
  personaIds: string[];
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

// Color token lookup
export const COLOR_MAP: Record<ColorKey, { bg: string; text: string }> = {
  red:   { bg: 'rgba(228,0,43,0.1)',   text: '#E4002B' },
  blue:  { bg: 'rgba(96,165,250,0.12)', text: '#3b82f6' },
  green: { bg: 'rgba(52,211,153,0.12)', text: '#10b981' },
  slate: { bg: 'rgba(0,0,0,0.06)',      text: 'rgba(0,0,0,0.5)' },
};
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors (or only pre-existing errors unrelated to this file)

- [ ] **Step 3: Commit**

```bash
git add src/components/sandbox/types.ts
git commit -m "feat(sandbox): add shared TypeScript types"
```

---

### Task 3: localStorage storage utilities

**Files:**
- Create: `src/components/sandbox/storage.ts`

- [ ] **Step 1: Write storage module**

```typescript
// src/components/sandbox/storage.ts
import type { Conversation } from './types';

const KEY = 'sandbox_conversations';
const MAX = 50;

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Conversation[]) : [];
  } catch {
    return [];
  }
}

export function saveConversations(convs: Conversation[]): void {
  // Keep most recent MAX, sorted by updatedAt desc
  const pruned = [...convs]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(pruned));
}

export function upsertConversation(conv: Conversation): Conversation[] {
  const all = loadConversations();
  const idx = all.findIndex(c => c.id === conv.id);
  if (idx >= 0) {
    all[idx] = conv;
  } else {
    all.unshift(conv);
  }
  saveConversations(all);
  return loadConversations();
}

export function deleteConversation(id: string): Conversation[] {
  const all = loadConversations().filter(c => c.id !== id);
  saveConversations(all);
  return all;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/storage.ts
git commit -m "feat(sandbox): add localStorage storage utilities"
```

---

### Task 4: Password gate — middleware

**Files:**
- Create: `src/middleware.ts` (or modify if it exists)

- [ ] **Step 1: Check if middleware exists**

```bash
ls src/middleware.ts 2>/dev/null && echo "exists" || echo "missing"
```

- [ ] **Step 2: Write middleware**

If `src/middleware.ts` does not exist, create it. If it exists, add the sandbox guard block before the existing `next()` call.

```typescript
// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  if (pathname === '/tools/sandbox' || pathname.startsWith('/tools/sandbox/')) {
    const env = context.locals.runtime?.env ?? import.meta.env;
    const password: string = env.SANDBOX_PASSWORD ?? '';

    // Check cookie
    const cookie = context.cookies.get('sandbox_auth');
    if (cookie?.value === password) {
      return next();
    }

    // Check POST form submission
    if (context.request.method === 'POST') {
      const form = await context.request.formData();
      const attempt = form.get('password') as string | null;
      if (attempt && attempt === password) {
        const response = await next();
        // Set cookie on the response
        context.cookies.set('sandbox_auth', password, {
          path: '/',
          maxAge: 60 * 60 * 24 * 7, // 7 days
          httpOnly: true,
          sameSite: 'lax',
        });
        return response;
      }
    }

    // Render password prompt
    return new Response(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Synthetic Personas Sandbox</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'IBM Plex Sans', sans-serif; background: #f5f5f5; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { background: #fff; border-radius: 12px; padding: 40px; width: 360px; box-shadow: 0 2px 16px rgba(0,0,0,0.08); }
    h1 { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
    p { font-size: 13px; color: rgba(0,0,0,0.5); margin-bottom: 24px; }
    input { width: 100%; border: 1.5px solid rgba(0,0,0,0.12); border-radius: 8px; padding: 10px 12px; font-size: 14px; font-family: inherit; outline: none; }
    input:focus { border-color: #E4002B; }
    button { margin-top: 12px; width: 100%; background: #E4002B; color: #fff; border: none; border-radius: 8px; padding: 11px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit; }
    .err { margin-top: 10px; font-size: 13px; color: #E4002B; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Synthetic Personas Sandbox</h1>
    <p>SIT team access only</p>
    <form method="POST">
      <input type="password" name="password" placeholder="Password" autofocus />
      <button type="submit">Enter</button>
    </form>
  </div>
</body>
</html>`,
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );
  }

  return next();
});
```

- [ ] **Step 3: Add env var to wrangler.jsonc for local dev**

Open `wrangler.jsonc` and add a `vars` block (before the closing `}`):

```jsonc
"vars": {
  "SANDBOX_PASSWORD": "sit-sandbox",
  "FIGMA_ACCESS_TOKEN": "your-figma-token-here"
}
```

- [ ] **Step 4: Commit**

```bash
git add src/middleware.ts wrangler.jsonc
git commit -m "feat(sandbox): add password gate middleware"
```

---

### Task 5: Persona data directory

**Files:**
- Create: `src/data/personas/.gitkeep`

- [ ] **Step 1: Create directory and placeholder**

```bash
mkdir -p src/data/personas
touch src/data/personas/.gitkeep
```

- [ ] **Step 2: Create a sample persona for development**

Create `src/data/personas/cet-career-switcher.json`:

```json
{
  "id": "cet-career-switcher",
  "cohort": "CET",
  "initials": "CS",
  "colorKey": "red",
  "identity": {
    "name": "The Career Switcher",
    "kicker": "Upskilling to escape a career that no longer fits",
    "description": "Mid-career professionals who feel stuck or unfulfilled in their current role and see SIT as a credible pathway to reinvention. They're motivated but anxious — they've made commitments (mortgage, family) that make going back to study feel high-stakes.",
    "demographics": "30–42 · Mid-career professional"
  },
  "influences": [
    "LinkedIn success stories of people who switched careers through upskilling",
    "Peers who have successfully transitioned into tech or design roles",
    "Job market anxiety — hearing about redundancies in their sector"
  ],
  "livedExperience": "Ten years in a role that made sense at 22 but feels like a trap at 35. The pay is decent, but the work is hollow. I've been watching people around me pivot — into UX, into data, into product — and wondering if I left it too late. SIT keeps coming up. The part-time options mean I don't have to blow everything up at once.",
  "behaviours": [
    "Researches extensively before committing — reads forums, watches YouTube reviews of courses",
    "Compares SIT against private providers on price and job outcomes",
    "Asks detailed questions about workload and how it fits around a full-time job"
  ],
  "barriers": [
    "Fear of failing academically after years out of study",
    "Uncertainty about whether a SIT qualification will actually change their job prospects",
    "Time pressure — feels like every year they delay makes the switch harder"
  ],
  "motivations": [
    "Desire for work that feels meaningful and uses more of their capability",
    "Wanting a qualification that signals a credible transition to employers",
    "Part-time options that let them hedge — keep income while they upskill"
  ],
  "goals": [
    "Understand which programmes give the fastest route to a career change",
    "Assess whether SIT's reputation will open doors in their target industry",
    "Figure out how to manage study alongside current job and family commitments"
  ],
  "habits": [
    "Browses course options late at night when the kids are asleep",
    "Saves multiple tabs and comes back repeatedly before making a decision",
    "Talks the decision over with a partner or close friend before applying"
  ],
  "spiral": [
    { "step": 1, "text": "Trigger: redundancy scare, a friend's promotion, or hitting a ceiling" },
    { "step": 2, "text": "Research phase: Googles 'career change Singapore', finds SIT in comparison lists" },
    { "step": 3, "text": "Deep dive: visits SIT site repeatedly, reads programme pages, checks fees and duration" },
    { "step": 4, "text": "Decision point: contacts admissions or attends an open house to pressure-test the leap" }
  ]
}
```

Also create `src/data/personas/pet-direct-applicant.json`:

```json
{
  "id": "pet-direct-applicant",
  "cohort": "PET",
  "initials": "DA",
  "colorKey": "green",
  "identity": {
    "name": "The Direct Applicant",
    "kicker": "Coming straight from poly with a clear destination in mind",
    "description": "Recent polytechnic graduates who see SIT as a direct continuation of their education — a natural next step, not a pivot. They're practical, outcome-focused, and already have some idea of the industry they want to enter. Their main job is to confirm SIT is the best bet compared to local alternatives.",
    "demographics": "19–23 · Polytechnic graduate"
  },
  "influences": [
    "Seniors from poly who went to SIT and are now working in target companies",
    "Parents who see a local degree as safer than overseas options",
    "University ranking comparisons shared in poly group chats"
  ],
  "livedExperience": "Finished my diploma in InfoComm. Not going overseas — too expensive and my family needs me around. SIT has the applied angle my friends keep talking about. I want to know if the companies I want to work at actually recruit from SIT — that's the whole question.",
  "behaviours": [
    "Checks graduate employment surveys before anything else",
    "Asks in Reddit and Telegram groups for honest opinions about SIT vs NTU/NUS",
    "Applies to multiple universities and picks based on acceptance + gut feel"
  ],
  "barriers": [
    "Uncertainty about whether SIT graduates are perceived as 'less than' NUS/NTU by employers",
    "Confusion about the university partnership model and what degree they actually receive",
    "Lack of strong personal brand for why they chose SIT over other options"
  ],
  "motivations": [
    "Getting a degree that leads to a good first job in their field",
    "Staying in Singapore, close to family and established social network",
    "Practical curriculum that feels less theoretical than a traditional university"
  ],
  "goals": [
    "Confirm that SIT graduates get hired by the companies they're targeting",
    "Understand what makes SIT different from just doing a degree at a local private school",
    "Know what the day-to-day of student life looks like on campus"
  ],
  "habits": [
    "Lurks on r/SGExams and SIT-related Telegram channels",
    "Asks poly seniors directly rather than relying on official sources",
    "Visits campus during open days to get a feel for the environment"
  ],
  "spiral": [
    { "step": 1, "text": "Trigger: poly graduation approaching, starts thinking about next step" },
    { "step": 2, "text": "Shortlist: SIT appears alongside NTU, NUS, SUSS — compares on course and reputation" },
    { "step": 3, "text": "Validation: asks peers, reads employment stats, checks specific programme pages" },
    { "step": 4, "text": "Application: applies to multiple, waits to compare offers before deciding" }
  ]
}
```

- [ ] **Step 3: Commit**

```bash
git add src/data/personas/
git commit -m "feat(sandbox): add persona data directory with sample archetypes"
```

---

### Task 6: CLI generate-personas script

**Files:**
- Create: `scripts/generate-personas.js`

- [ ] **Step 1: Write the CLI script**

```javascript
#!/usr/bin/env node
// scripts/generate-personas.js
// Usage: node scripts/generate-personas.js --input ../sit-ut/ --output src/data/personas/

import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, basename, extname } from 'path';
import { parseArgs } from 'util';
import mammoth from 'mammoth';
import Anthropic from '@anthropic-ai/sdk';

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    input:  { type: 'string', short: 'i' },
    output: { type: 'string', short: 'o' },
  },
});

if (!values.input || !values.output) {
  console.error('Usage: node scripts/generate-personas.js --input <dir> --output <dir>');
  process.exit(1);
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Color rotation across all archetypes in order
const COLOR_KEYS = ['red', 'blue', 'green', 'slate'];

async function extractText(filePath) {
  const buffer = await readFile(filePath);
  const { value } = await mammoth.extractRawText({ buffer });
  return value.trim();
}

function detectCohort(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('cet')) return 'CET';
  if (lower.includes('pet')) return 'PET';
  // Fallback: prompt will have to infer from content
  return null;
}

function makeInitials(name) {
  // "The Career Switcher" → "CS", "The Direct Applicant" → "DA"
  const words = name.replace(/^The\s+/i, '').split(/\s+/);
  return words.slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function slugify(name) {
  return name.toLowerCase().replace(/^the\s+/i, '').replace(/\s+/g, '-').replace(/[^a-z-]/g, '');
}

const ARCHETYPE_PROMPT = (cohort, transcripts) => `
You are a UX research synthesist. Below are usability testing transcripts from ${cohort} participants.

Analyse these transcripts and identify 2–3 distinct behavioural cluster archetypes that emerge across participants. Each archetype should represent a meaningful pattern of behaviours, motivations, barriers, and attitudes — not an individual participant.

For each archetype, output a JSON object with this exact schema:
{
  "identity": {
    "name": "The [Archetype Name]",
    "kicker": "one-sentence essence of who this person is",
    "description": "2–3 sentence profile, written in second person ('They are...')",
    "demographics": "age range · role descriptor"
  },
  "influences": ["...", "...", "..."],
  "livedExperience": "First-person inner monologue, 3–4 sentences, capturing their emotional relationship with SIT",
  "behaviours": ["...", "...", "..."],
  "barriers": ["...", "...", "..."],
  "motivations": ["...", "...", "..."],
  "goals": ["...", "...", "..."],
  "habits": ["...", "...", "..."],
  "spiral": [
    { "step": 1, "text": "Trigger: ..." },
    { "step": 2, "text": "..." },
    { "step": 3, "text": "..." },
    { "step": 4, "text": "..." }
  ]
}

Output a JSON array of 2–3 archetype objects. No markdown, no commentary — raw JSON array only.

---

TRANSCRIPTS:
${transcripts}
`;

async function synthesiseArchetypes(cohort, texts) {
  const combined = texts.map((t, i) => `--- Participant ${i + 1} ---\n${t}`).join('\n\n');
  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 8192,
    messages: [{ role: 'user', content: ARCHETYPE_PROMPT(cohort, combined) }],
  });

  const raw = message.content[0].text.trim();
  // Strip ```json fence if present
  const json = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  return JSON.parse(json);
}

async function run() {
  const inputDir = values.input;
  const outputDir = values.output;

  await mkdir(outputDir, { recursive: true });

  const files = (await readdir(inputDir)).filter(f => extname(f).toLowerCase() === '.docx');
  if (files.length === 0) {
    console.error(`No .docx files found in ${inputDir}`);
    process.exit(1);
  }

  console.log(`Found ${files.length} transcript(s)`);

  // Group by cohort
  const groups = { CET: [], PET: [] };
  for (const file of files) {
    const cohort = detectCohort(file) ?? 'CET';
    const text = await extractText(join(inputDir, file));
    groups[cohort].push(text);
    console.log(`  ${file} → ${cohort} (${text.length} chars)`);
  }

  let colorIndex = 0;
  const allArchetypes = [];

  for (const [cohort, texts] of Object.entries(groups)) {
    if (texts.length === 0) continue;
    console.log(`\nSynthesising ${cohort} archetypes from ${texts.length} transcript(s)…`);
    const archetypes = await synthesiseArchetypes(cohort, texts);
    console.log(`  Generated ${archetypes.length} archetype(s)`);

    for (const archetype of archetypes) {
      const slug = slugify(archetype.identity.name);
      const id = `${cohort.toLowerCase()}-${slug}`;
      const persona = {
        id,
        cohort,
        initials: makeInitials(archetype.identity.name),
        colorKey: COLOR_KEYS[colorIndex % COLOR_KEYS.length],
        ...archetype,
      };
      colorIndex++;

      const outPath = join(outputDir, `${id}.json`);
      await writeFile(outPath, JSON.stringify(persona, null, 2));
      console.log(`  → ${outPath}`);
      allArchetypes.push(persona);
    }
  }

  console.log(`\nDone. ${allArchetypes.length} persona(s) written to ${outputDir}`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 2: Make it executable**

```bash
chmod +x scripts/generate-personas.js
```

- [ ] **Step 3: Verify it parses without errors**

```bash
node --input-type=module --eval "import('./scripts/generate-personas.js').catch(e => { if (!e.message.includes('input') && !e.message.includes('output')) throw e; })"
```

Expected: exits cleanly (the --input/--output error is expected without args)

- [ ] **Step 4: Commit**

```bash
git add scripts/generate-personas.js
git commit -m "feat(sandbox): add CLI persona generation script"
```

---

### Task 7: `/api/chat` — Anthropic SSE proxy

**Files:**
- Create: `src/pages/api/chat.ts`

- [ ] **Step 1: Create the API directory and chat route**

```bash
mkdir -p src/pages/api
```

```typescript
// src/pages/api/chat.ts
import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';

export const prerender = false;

function getEnv(locals: App.Locals) {
  return (locals as any).runtime?.env ?? import.meta.env;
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

Respond as this persona would — authentically, with their voice, concerns, and perspective. When shown designs or images, react with the curiosity, confusion, or confidence this persona would feel. Keep responses conversational (2–4 sentences unless asked for more). Never break character or acknowledge being an AI.`;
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

Keep each persona's response to 2–3 sentences. Personas may agree, disagree, or build on each other naturally. Never break character or acknowledge being an AI.`;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getEnv(locals);
  const apiKey: string = env.ANTHROPIC_API_KEY ?? '';
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Missing ANTHROPIC_API_KEY' }), { status: 500 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
  }

  const { personaIds, messages, attachments = [], mode = 'chat' } = body;

  // Load persona JSON files
  // In Cloudflare Workers, we import persona data as static JSON at build time
  // Personas are bundled via glob import
  const personaModules = import.meta.glob('/src/data/personas/*.json', { eager: true });
  const personas = (personaIds as string[]).map(id => {
    const mod = personaModules[`/src/data/personas/${id}.json`] as any;
    if (!mod) throw new Error(`Persona not found: ${id}`);
    return mod.default ?? mod;
  });

  const client = new Anthropic({ apiKey });
  const systemPrompt = buildSystemPrompt(personas);

  // Build messages array with attachment support
  const anthropicMessages = messages.map((m: any) => {
    if (m.role === 'user' && attachments && m === messages[messages.length - 1] && attachments.length > 0) {
      // Attach images to last user message
      const content: any[] = attachments.map((a: any) => ({
        type: 'image',
        source: { type: 'base64', media_type: 'image/png', data: a.data },
      }));
      content.push({ type: 'text', text: m.content });
      return { role: 'user', content };
    }
    return { role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content };
  });

  if (mode === 'focus-group') {
    // Non-streaming for focus groups
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: anthropicMessages,
    });
    return new Response(JSON.stringify({ content: response.content[0].text }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Streaming for single chat
  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: anthropicMessages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          const data = `data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`;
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
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/api/chat.ts
git commit -m "feat(sandbox): add Anthropic chat API route with SSE streaming"
```

---

### Task 8: `/api/figma-screenshot` route

**Files:**
- Create: `src/pages/api/figma-screenshot.ts`

- [ ] **Step 1: Write figma screenshot route**

```typescript
// src/pages/api/figma-screenshot.ts
import type { APIRoute } from 'astro';

export const prerender = false;

function getEnv(locals: App.Locals) {
  return (locals as any).runtime?.env ?? import.meta.env;
}

function parseFigmaUrl(url: string): { fileKey: string; nodeId: string } | null {
  try {
    const parsed = new URL(url);
    // /design/:fileKey/:name or /design/:fileKey/...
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

  // Step 1: Get image export URL from Figma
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

  // Step 2: Fetch the PNG and return it
  const pngRes = await fetch(imageUrl);
  if (!pngRes.ok) {
    return new Response(JSON.stringify({ error: 'Failed to fetch PNG' }), { status: 502 });
  }

  const pngBuffer = await pngRes.arrayBuffer();
  const base64 = Buffer.from(pngBuffer).toString('base64');

  return new Response(JSON.stringify({ data: base64, filename: `figma-${nodeId}.png` }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/api/figma-screenshot.ts
git commit -m "feat(sandbox): add Figma screenshot proxy API route"
```

---

### Task 9: `/api/title` — auto-naming background route

**Files:**
- Create: `src/pages/api/title.ts`

- [ ] **Step 1: Write title generation route**

```typescript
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

  const text = response.content[0].text.trim();
  return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } });
};
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/api/title.ts
git commit -m "feat(sandbox): add title/description generation API route"
```

---

### Task 10: PersonaProfile component

**Files:**
- Create: `src/components/sandbox/PersonaProfile.tsx`

- [ ] **Step 1: Write PersonaProfile**

```tsx
// src/components/sandbox/PersonaProfile.tsx
import type { Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  persona: Persona;
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', marginBottom: 8 }}>
        {title}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {items.map((item, i) => (
          <li key={i} style={{ fontSize: 13, color: 'rgba(0,0,0,0.7)', lineHeight: 1.5, display: 'flex', gap: 8 }}>
            <span style={{ color: 'rgba(0,0,0,0.25)', flexShrink: 0 }}>—</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PersonaProfile({ persona }: Props) {
  const colors = COLOR_MAP[persona.colorKey];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, height: '100%', overflowY: 'auto' }}>
      {/* Avatar + identity */}
      <div style={{ padding: '28px 28px 20px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: colors.bg, color: colors.text,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, marginBottom: 14,
        }}>
          {persona.initials}
        </div>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', marginBottom: 4 }}>
          {persona.cohort}
        </div>
        <div style={{ fontSize: 18, fontWeight: 600, color: '#000', marginBottom: 4 }}>
          {persona.identity.name}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)', lineHeight: 1.5, marginBottom: 10 }}>
          {persona.identity.kicker}
        </div>
        <div style={{
          display: 'inline-block', fontSize: 11, color: 'rgba(0,0,0,0.4)',
          background: 'rgba(0,0,0,0.05)', borderRadius: 4, padding: '2px 8px',
        }}>
          {persona.identity.demographics}
        </div>
      </div>

      {/* Scrollable sections */}
      <div style={{ padding: '20px 28px', flex: 1 }}>
        <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.65)', lineHeight: 1.6, marginBottom: 20, fontStyle: 'italic' }}>
          "{persona.livedExperience}"
        </div>

        <Section title="Behaviours" items={persona.behaviours} />
        <Section title="Barriers" items={persona.barriers} />
        <Section title="Motivations" items={persona.motivations} />
        <Section title="Goals" items={persona.goals} />

        {/* The Spiral */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', marginBottom: 10 }}>
            The Spiral
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {persona.spiral.map(s => (
              <div key={s.step} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: colors.bg, color: colors.text,
                  fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {s.step}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.7)', lineHeight: 1.5, paddingTop: 2 }}>{s.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/PersonaProfile.tsx
git commit -m "feat(sandbox): add PersonaProfile component"
```

---

### Task 11: NewChatModal component

**Files:**
- Create: `src/components/sandbox/NewChatModal.tsx`

- [ ] **Step 1: Write NewChatModal**

```tsx
// src/components/sandbox/NewChatModal.tsx
import { useState } from 'react';
import type { Persona } from './types';
import { COLOR_MAP } from './types';
import { PersonaProfile } from './PersonaProfile';

interface Props {
  personas: Persona[];
  onStart: (personaId: string) => void;
  onClose: () => void;
}

function PersonaAvatar({ persona, size = 36 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.35,
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.33, fontWeight: 700, flexShrink: 0,
    }}>
      {persona.initials}
    </div>
  );
}

export function NewChatModal({ personas, onStart, onClose }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedPersona = personas.find(p => p.id === selected) ?? personas[0];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div
        style={{
          background: '#fff', borderRadius: 16, width: 760, maxWidth: '95vw',
          height: 560, maxHeight: '90vh', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', boxShadow: '0 8px 48px rgba(0,0,0,0.18)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>New chat</div>
        </div>

        {/* Body: profile left, list right */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: profile */}
          <div style={{ width: 320, borderRight: '1px solid rgba(0,0,0,0.07)', overflowY: 'auto' }}>
            {selectedPersona && <PersonaProfile persona={selectedPersona} />}
          </div>

          {/* Right: persona list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            {personas.map(p => {
              const colors = COLOR_MAP[p.colorKey];
              const isSelected = selected === p.id || (!selected && p === personas[0]);
              return (
                <div
                  key={p.id}
                  onClick={() => setSelected(p.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px', cursor: 'pointer',
                    background: isSelected ? 'rgba(228,0,43,0.04)' : 'transparent',
                    borderLeft: isSelected ? '2px solid #E4002B' : '2px solid transparent',
                  }}
                >
                  <PersonaAvatar persona={p} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#000' }}>{p.identity.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.identity.kicker}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: '0.06em',
                    color: colors.text, background: colors.bg,
                    borderRadius: 4, padding: '2px 6px',
                  }}>
                    {p.cohort}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid rgba(0,0,0,0.07)',
          display: 'flex', justifyContent: 'flex-end', gap: 10,
        }}>
          <button
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 14, cursor: 'pointer', color: 'rgba(0,0,0,0.6)' }}
          >
            Cancel
          </button>
          <button
            onClick={() => selectedPersona && onStart(selectedPersona.id)}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#E4002B', color: '#fff', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
          >
            Start chat →
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/NewChatModal.tsx
git commit -m "feat(sandbox): add NewChatModal component"
```

---

### Task 12: FocusGroupModal component

**Files:**
- Create: `src/components/sandbox/FocusGroupModal.tsx`

- [ ] **Step 1: Write FocusGroupModal**

```tsx
// src/components/sandbox/FocusGroupModal.tsx
import { useState } from 'react';
import type { Persona } from './types';
import { COLOR_MAP } from './types';
import { PersonaProfile } from './PersonaProfile';

interface Props {
  personas: Persona[];
  onStart: (personaIds: string[]) => void;
  onClose: () => void;
}

function PersonaAvatar({ persona, size = 36 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.35,
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.33, fontWeight: 700, flexShrink: 0,
    }}>
      {persona.initials}
    </div>
  );
}

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <div style={{
      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
      border: checked ? 'none' : '1.5px solid rgba(0,0,0,0.15)',
      background: checked ? '#E4002B' : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'background 0.12s, border-color 0.12s',
    }}>
      {checked && (
        <div style={{
          width: 9, height: 5,
          borderLeft: '1.5px solid #fff',
          borderBottom: '1.5px solid #fff',
          transform: 'rotate(-45deg) translate(1px, -1px)',
        }} />
      )}
    </div>
  );
}

export function FocusGroupModal({ personas, onStart, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<string>(personas[0]?.id ?? '');

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setPreview(id);
  };

  const previewPersona = personas.find(p => p.id === preview) ?? personas[0];
  const selectedPersonas = personas.filter(p => selected.has(p.id));
  const canStart = selected.size >= 2;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div
        style={{
          background: '#fff', borderRadius: 16, width: 760, maxWidth: '95vw',
          height: 560, maxHeight: '90vh', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', boxShadow: '0 8px 48px rgba(0,0,0,0.18)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>New focus group</div>
          <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.4)' }}>{selected.size} selected</div>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: profile */}
          <div style={{ width: 320, borderRight: '1px solid rgba(0,0,0,0.07)', overflowY: 'auto' }}>
            {previewPersona && <PersonaProfile persona={previewPersona} />}
          </div>

          {/* Right: multi-select list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            {personas.map(p => {
              const colors = COLOR_MAP[p.colorKey];
              const isChecked = selected.has(p.id);
              const isPreviewed = preview === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px', cursor: 'pointer',
                    background: isPreviewed ? 'rgba(228,0,43,0.04)' : 'transparent',
                  }}
                >
                  <Checkbox checked={isChecked} />
                  <PersonaAvatar persona={p} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#000' }}>{p.identity.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.identity.kicker}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: '0.06em',
                    color: colors.text, background: colors.bg,
                    borderRadius: 4, padding: '2px 6px',
                  }}>
                    {p.cohort}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid rgba(0,0,0,0.07)',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          {/* Stacked avatars */}
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative', height: 28, flex: 1 }}>
            {selectedPersonas.map((p, i) => (
              <div key={p.id} style={{ position: 'absolute', left: i * 18 }}>
                <PersonaAvatar persona={p} size={28} />
              </div>
            ))}
            {selected.size > 0 && (
              <div style={{ marginLeft: selected.size * 18 + 8, fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
                {selected.size} {selected.size === 1 ? 'persona' : 'personas'} in this focus group
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 14, cursor: 'pointer', color: 'rgba(0,0,0,0.6)', flexShrink: 0 }}
          >
            Cancel
          </button>
          <button
            disabled={!canStart}
            onClick={() => canStart && onStart([...selected])}
            style={{
              padding: '8px 16px', borderRadius: 8, border: 'none', flexShrink: 0,
              background: canStart ? '#E4002B' : 'rgba(0,0,0,0.1)',
              color: canStart ? '#fff' : 'rgba(0,0,0,0.3)',
              fontSize: 14, fontWeight: 500, cursor: canStart ? 'pointer' : 'default',
            }}
          >
            Start focus group →
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/FocusGroupModal.tsx
git commit -m "feat(sandbox): add FocusGroupModal with multi-select and CSS checkboxes"
```

---

### Task 13: Leaf components — MessageBubble, FigmaCard, TypingIndicator

**Files:**
- Create: `src/components/sandbox/MessageBubble.tsx`
- Create: `src/components/sandbox/FigmaCard.tsx`
- Create: `src/components/sandbox/TypingIndicator.tsx`

- [ ] **Step 1: Write MessageBubble**

```tsx
// src/components/sandbox/MessageBubble.tsx
import type { Message, Persona } from './types';
import { COLOR_MAP } from './types';
import { FigmaCard } from './FigmaCard';

interface Props {
  message: Message;
  persona?: Persona;
}

export function MessageBubble({ message, persona }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <div style={{ maxWidth: '66%' }}>
          {message.attachments?.map((a, i) => (
            a.type === 'figma' || a.type === 'image'
              ? <FigmaCard key={i} data={a.data} filename={a.filename} />
              : null
          ))}
          {message.content && (
            <div style={{
              background: '#1a1a1a', color: '#fff', borderRadius: '16px 16px 4px 16px',
              padding: '10px 14px', fontSize: 14, lineHeight: 1.55,
            }}>
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  const colors = persona ? COLOR_MAP[persona.colorKey] : { bg: 'rgba(0,0,0,0.05)', text: 'rgba(0,0,0,0.6)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 20, maxWidth: '72%' }}>
      {persona && (
        <div style={{ fontSize: 11, fontWeight: 600, color: colors.text, marginBottom: 6, letterSpacing: '0.04em' }}>
          {persona.identity.name}
        </div>
      )}
      <div style={{
        background: '#fff', border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: '4px 16px 16px 16px',
        padding: '12px 16px', fontSize: 14, lineHeight: 1.6, color: '#1a1a1a',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        {message.content}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write FigmaCard**

```tsx
// src/components/sandbox/FigmaCard.tsx

interface Props {
  data: string;    // base64 PNG
  filename: string;
}

export function FigmaCard({ data, filename }: Props) {
  return (
    <div style={{
      border: '1px solid rgba(0,0,0,0.1)', borderRadius: 10, overflow: 'hidden',
      marginBottom: 8, background: '#fff',
    }}>
      <img
        src={`data:image/png;base64,${data}`}
        alt={filename}
        style={{ width: '100%', maxWidth: 320, display: 'block' }}
      />
      <div style={{
        padding: '8px 12px', fontSize: 11, color: 'rgba(0,0,0,0.45)',
        borderTop: '1px solid rgba(0,0,0,0.07)', fontFamily: 'monospace',
      }}>
        {filename}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write TypingIndicator**

```tsx
// src/components/sandbox/TypingIndicator.tsx
import type { Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  persona?: Persona;
}

export function TypingIndicator({ persona }: Props) {
  const colors = persona ? COLOR_MAP[persona.colorKey] : { bg: 'rgba(0,0,0,0.05)', text: 'rgba(0,0,0,0.4)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 16, maxWidth: '72%' }}>
      {persona && (
        <div style={{ fontSize: 11, fontWeight: 600, color: colors.text, marginBottom: 6, letterSpacing: '0.04em' }}>
          {persona.identity.name}
        </div>
      )}
      <div style={{
        background: '#fff', border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: '4px 16px 16px 16px',
        padding: '14px 18px', display: 'flex', gap: 5, alignItems: 'center',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'rgba(0,0,0,0.25)',
              animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
        <style>{`
          @keyframes typing-dot {
            0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
            30% { transform: translateY(-4px); opacity: 1; }
          }
        `}</style>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/sandbox/MessageBubble.tsx src/components/sandbox/FigmaCard.tsx src/components/sandbox/TypingIndicator.tsx
git commit -m "feat(sandbox): add MessageBubble, FigmaCard, TypingIndicator components"
```

---

### Task 14: useConversations hook

**Files:**
- Create: `src/components/sandbox/useConversations.ts`

- [ ] **Step 1: Write useConversations**

```typescript
// src/components/sandbox/useConversations.ts
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Conversation, Message, Attachment } from './types';
import { loadConversations, upsertConversation, deleteConversation } from './storage';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    setConversations(loadConversations());
  }, []);

  const activeConversation = conversations.find(c => c.id === activeId) ?? null;

  const createConversation = useCallback((
    type: 'chat' | 'focus-group',
    personaIds: string[]
  ): Conversation => {
    const conv: Conversation = {
      id: uuidv4(),
      type,
      personaIds,
      title: 'New conversation',
      description: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    const next = upsertConversation(conv);
    setConversations(next);
    setActiveId(conv.id);
    return conv;
  }, []);

  const appendMessage = useCallback((convId: string, message: Message) => {
    setConversations(prev => {
      const conv = prev.find(c => c.id === convId);
      if (!conv) return prev;
      const updated = { ...conv, messages: [...conv.messages, message], updatedAt: Date.now() };
      const next = upsertConversation(updated);
      return next;
    });
  }, []);

  const updateConversationMeta = useCallback((convId: string, patch: Partial<Pick<Conversation, 'title' | 'description'>>) => {
    setConversations(prev => {
      const conv = prev.find(c => c.id === convId);
      if (!conv) return prev;
      const updated = { ...conv, ...patch, updatedAt: Date.now() };
      const next = upsertConversation(updated);
      return next;
    });
  }, []);

  const removeConversation = useCallback((convId: string) => {
    setConversations(deleteConversation(convId));
    setActiveId(prev => (prev === convId ? null : prev));
  }, []);

  return {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    appendMessage,
    updateConversationMeta,
    removeConversation,
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/useConversations.ts
git commit -m "feat(sandbox): add useConversations hook"
```

---

### Task 15: useAutoNaming hook

**Files:**
- Create: `src/components/sandbox/useAutoNaming.ts`

- [ ] **Step 1: Write useAutoNaming**

```typescript
// src/components/sandbox/useAutoNaming.ts
import { useEffect, useRef } from 'react';
import type { Conversation } from './types';

interface Options {
  conversation: Conversation | null;
  onTitleGenerated: (convId: string, title: string) => void;
  onDescriptionGenerated: (convId: string, description: string) => void;
}

export function useAutoNaming({ conversation, onTitleGenerated, onDescriptionGenerated }: Options) {
  const titleGeneratedFor = useRef<Set<string>>(new Set());
  const descGeneratedFor = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!conversation) return;

    const userMessages = conversation.messages.filter(m => m.role === 'user');
    const key = conversation.id;

    if (userMessages.length >= 2 && !titleGeneratedFor.current.has(key) && conversation.title === 'New conversation') {
      titleGeneratedFor.current.add(key);
      const messagesForApi = conversation.messages.slice(0, 6).map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : '',
      }));
      fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesForApi, type: 'title' }),
      })
        .then(r => r.json())
        .then((data: { text: string }) => onTitleGenerated(key, data.text))
        .catch(() => {/* silent */});
    }

    if (userMessages.length >= 4 && !descGeneratedFor.current.has(key) && !conversation.description) {
      descGeneratedFor.current.add(key);
      const messagesForApi = conversation.messages.slice(0, 12).map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : '',
      }));
      fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesForApi, type: 'description' }),
      })
        .then(r => r.json())
        .then((data: { text: string }) => onDescriptionGenerated(key, data.text))
        .catch(() => {/* silent */});
    }
  }, [conversation?.messages.length, conversation?.id]);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/useAutoNaming.ts
git commit -m "feat(sandbox): add useAutoNaming hook for background title/description generation"
```

---

### Task 16: GroupInfoDialog component

**Files:**
- Create: `src/components/sandbox/GroupInfoDialog.tsx`

- [ ] **Step 1: Write GroupInfoDialog**

```tsx
// src/components/sandbox/GroupInfoDialog.tsx
import { useState } from 'react';
import type { Conversation, Persona } from './types';
import { PersonaProfile } from './PersonaProfile';
import { COLOR_MAP } from './types';

interface Props {
  conversation: Conversation;
  personas: Persona[];
  onClose: () => void;
  onTitleChange: (title: string) => void;
}

function PersonaAvatar({ persona, size = 32 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.35,
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.33, fontWeight: 700, flexShrink: 0,
    }}>
      {persona.initials}
    </div>
  );
}

export function GroupInfoDialog({ conversation, personas, onClose, onTitleChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [title, setTitle] = useState(conversation.title);

  const members = personas.filter(p => conversation.personaIds.includes(p.id));

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(2px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div
        style={{
          background: '#fff', borderRadius: 14, width: 480, maxWidth: '95vw',
          maxHeight: '80vh', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={() => onTitleChange(title)}
            style={{
              fontSize: 18, fontWeight: 600, border: 'none', outline: 'none',
              width: '100%', fontFamily: 'inherit', background: 'transparent',
              padding: 0,
            }}
          />
          {conversation.description && (
            <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', marginTop: 6, lineHeight: 1.5 }}>
              {conversation.description}
            </div>
          )}
        </div>

        <div style={{ overflowY: 'auto', padding: '12px 0' }}>
          <div style={{ padding: '0 24px 8px', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase' }}>
            Members
          </div>
          {members.map(p => (
            <div key={p.id}>
              <div
                onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 24px', cursor: 'pointer',
                  background: expandedId === p.id ? 'rgba(0,0,0,0.02)' : 'transparent',
                }}
              >
                <PersonaAvatar persona={p} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{p.identity.name}</div>
                  <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>{p.identity.demographics}</div>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.3)' }}>{expandedId === p.id ? '▲' : '▼'}</div>
              </div>
              {expandedId === p.id && (
                <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', borderBottom: '1px solid rgba(0,0,0,0.06)', maxHeight: 400, overflowY: 'auto' }}>
                  <PersonaProfile persona={p} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/GroupInfoDialog.tsx
git commit -m "feat(sandbox): add GroupInfoDialog with expandable member profiles"
```

---

### Task 17: Sidebar component

**Files:**
- Create: `src/components/sandbox/Sidebar.tsx`

- [ ] **Step 1: Write Sidebar**

```tsx
// src/components/sandbox/Sidebar.tsx
import type { Conversation, Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  personas: Persona[];
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onNewFocusGroup: () => void;
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function AvatarStack({ personaIds, personas }: { personaIds: string[]; personas: Persona[] }) {
  const members = personaIds.map(id => personas.find(p => p.id === id)).filter(Boolean) as Persona[];
  return (
    <div style={{ display: 'flex', position: 'relative', width: members.length * 10 + 18 }}>
      {members.slice(0, 3).map((p, i) => {
        const colors = COLOR_MAP[p.colorKey];
        return (
          <div key={p.id} style={{
            position: 'absolute', left: i * 10,
            width: 20, height: 20, borderRadius: 6,
            background: colors.bg, color: colors.text,
            fontSize: 8, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1.5px solid #f5f5f5',
          }}>
            {p.initials}
          </div>
        );
      })}
    </div>
  );
}

export function Sidebar({ conversations, activeId, personas, onSelect, onNewChat, onNewFocusGroup }: Props) {
  return (
    <div style={{
      width: 220, height: '100%', borderRight: '1px solid rgba(0,0,0,0.08)',
      display: 'flex', flexDirection: 'column', background: '#fafafa',
    }}>
      {/* Section label + buttons */}
      <div style={{ padding: '16px 14px 10px' }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase', marginBottom: 10 }}>
          Conversations
        </div>
        <button
          onClick={onNewChat}
          style={{
            width: '100%', padding: '8px 12px', marginBottom: 6,
            borderRadius: 8, border: '1.5px solid rgba(228,0,43,0.25)',
            background: 'rgba(228,0,43,0.04)', color: '#E4002B',
            fontSize: 13, fontWeight: 500, cursor: 'pointer', textAlign: 'left',
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> New chat
        </button>
        <button
          onClick={onNewFocusGroup}
          style={{
            width: '100%', padding: '8px 12px',
            borderRadius: 8, border: '1px solid rgba(0,0,0,0.1)',
            background: 'transparent', color: 'rgba(0,0,0,0.6)',
            fontSize: 13, cursor: 'pointer', textAlign: 'left',
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          <span style={{ fontSize: 14, lineHeight: 1 }}>⊕</span> Focus group
        </button>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {conversations.length === 0 && (
          <div style={{ padding: '20px 14px', fontSize: 12, color: 'rgba(0,0,0,0.35)', textAlign: 'center' }}>
            No conversations yet
          </div>
        )}
        {conversations.map(conv => {
          const isActive = conv.id === activeId;
          const firstPersona = personas.find(p => p.id === conv.personaIds[0]);
          return (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              style={{
                padding: '10px 14px', cursor: 'pointer',
                borderLeft: isActive ? '2px solid #E4002B' : '2px solid transparent',
                background: isActive ? 'rgba(228,0,43,0.04)' : 'transparent',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: isActive ? 500 : 400, color: '#000', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {conv.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)' }}>
                  {conv.type === 'focus-group' ? 'Focus group' : firstPersona?.identity.name ?? ''}
                </div>
                <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.3)' }}>
                  {relativeTime(conv.updatedAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/Sidebar.tsx
git commit -m "feat(sandbox): add Sidebar component"
```

---

### Task 18: ChatArea component

**Files:**
- Create: `src/components/sandbox/ChatArea.tsx`

- [ ] **Step 1: Write ChatArea**

```tsx
// src/components/sandbox/ChatArea.tsx
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Conversation, Persona, Message, Attachment } from './types';
import { COLOR_MAP } from './types';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { GroupInfoDialog } from './GroupInfoDialog';

interface Props {
  conversation: Conversation;
  personas: Persona[];
  title: string;
  onSendMessage: (content: string, attachments: Attachment[]) => void;
  onTitleChange: (title: string) => void;
}

function PersonaAvatar({ persona, size = 28 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.35,
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.33, fontWeight: 700,
    }}>
      {persona.initials}
    </div>
  );
}

export function ChatArea({ conversation, personas, title, onSendMessage, onTitleChange }: Props) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [figmaUrl, setFigmaUrl] = useState('');
  const [showFigmaInput, setShowFigmaInput] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const members = personas.filter(p => conversation.personaIds.includes(p.id));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages.length, isTyping]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/') || f.type === 'application/pdf');
    for (const file of files) {
      const data = await fileToBase64(file);
      setAttachments(prev => [...prev, { type: 'image', data, filename: file.name }]);
    }
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const data = await fileToBase64(file);
      setAttachments(prev => [...prev, { type: 'image', data, filename: file.name }]);
    }
  }, []);

  const handleFigmaSubmit = useCallback(async () => {
    if (!figmaUrl.trim()) return;
    try {
      const res = await fetch('/api/figma-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: figmaUrl }),
      });
      const { data, filename } = await res.json();
      setAttachments(prev => [...prev, { type: 'figma', data, filename }]);
      setFigmaUrl('');
      setShowFigmaInput(false);
    } catch {
      // silent
    }
  }, [figmaUrl]);

  const handleSend = useCallback(() => {
    if (!input.trim() && attachments.length === 0) return;
    onSendMessage(input.trim(), attachments);
    setInput('');
    setAttachments([]);
  }, [input, attachments, onSendMessage]);

  return (
    <div
      style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}
      onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'rgba(228,0,43,0.06)', border: '2px dashed #E4002B',
          borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 14, color: '#E4002B', fontWeight: 500 }}>Drop to attach</div>
        </div>
      )}

      {/* Header */}
      <div
        onClick={() => setShowGroupInfo(true)}
        style={{
          padding: '0 24px', height: 56, borderBottom: '1px solid rgba(0,0,0,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer',
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 600, color: '#000' }}>{title}</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {members.map(p => <PersonaAvatar key={p.id} persona={p} />)}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 0' }}>
        {conversation.messages.map((msg, i) => {
          const persona = msg.personaId ? personas.find(p => p.id === msg.personaId) : undefined;
          return <MessageBubble key={i} message={msg} persona={persona} />;
        })}
        {isTyping && <TypingIndicator persona={members[0]} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachments preview */}
      {attachments.length > 0 && (
        <div style={{ padding: '8px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {attachments.map((a, i) => (
            <div key={i} style={{
              fontSize: 11, background: 'rgba(0,0,0,0.06)', borderRadius: 6,
              padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {a.filename}
              <span onClick={() => setAttachments(prev => prev.filter((_, j) => j !== i))} style={{ cursor: 'pointer', color: 'rgba(0,0,0,0.4)' }}>×</span>
            </div>
          ))}
        </div>
      )}

      {/* Figma URL input */}
      {showFigmaInput && (
        <div style={{ padding: '8px 24px 0', display: 'flex', gap: 8 }}>
          <input
            value={figmaUrl}
            onChange={e => setFigmaUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleFigmaSubmit()}
            placeholder="Paste Figma URL…"
            style={{
              flex: 1, padding: '8px 12px', borderRadius: 8,
              border: '1px solid rgba(0,0,0,0.12)', fontSize: 13,
              outline: 'none', fontFamily: 'inherit',
            }}
            autoFocus
          />
          <button onClick={handleFigmaSubmit} style={{ padding: '8px 14px', borderRadius: 8, background: '#E4002B', color: '#fff', border: 'none', fontSize: 13, cursor: 'pointer' }}>
            Attach
          </button>
          <button onClick={() => setShowFigmaInput(false)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 13, cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      )}

      {/* Input area */}
      <div style={{ padding: '12px 24px 20px' }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: 8,
          border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: 12,
          padding: '10px 12px', background: '#fff',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          {/* Paperclip */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Attach file"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0 4px', color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
          </button>
          {/* Figma logo */}
          <button
            onClick={() => setShowFigmaInput(true)}
            title="Attach Figma frame"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0 4px', color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center' }}
          >
            <svg width="14" height="18" viewBox="0 0 38 57" fill="currentColor">
              <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5z"/>
              <path d="M9.5 57A9.5 9.5 0 0 1 9.5 38h9.5v9.5A9.5 9.5 0 0 1 9.5 57z"/>
              <path d="M0 19A9.5 9.5 0 0 1 9.5 9.5H19V28.5H9.5A9.5 9.5 0 0 1 0 19z"/>
              <path d="M0 9.5A9.5 9.5 0 0 1 9.5 0H19V19H9.5A9.5 9.5 0 0 1 0 9.5z"/>
              <path d="M19 0H28.5A9.5 9.5 0 0 1 28.5 19H19z"/>
            </svg>
          </button>

          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Message or drag and drop"
            rows={1}
            style={{
              flex: 1, border: 'none', outline: 'none', resize: 'none',
              fontSize: 14, fontFamily: 'inherit', lineHeight: 1.5,
              background: 'transparent', color: '#000',
            }}
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() && attachments.length === 0}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none',
              background: (input.trim() || attachments.length > 0) ? '#E4002B' : 'rgba(0,0,0,0.08)',
              color: (input.trim() || attachments.length > 0) ? '#fff' : 'rgba(0,0,0,0.3)',
              fontSize: 13, fontWeight: 500, cursor: (input.trim() || attachments.length > 0) ? 'pointer' : 'default',
              transition: 'background 0.12s',
            }}
          >
            Send
          </button>
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/*,application/pdf" multiple style={{ display: 'none' }} onChange={handleFileSelect} />

      {showGroupInfo && (
        <GroupInfoDialog
          conversation={{ ...conversation, title }}
          personas={personas}
          onClose={() => setShowGroupInfo(false)}
          onTitleChange={onTitleChange}
        />
      )}
    </div>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/ChatArea.tsx
git commit -m "feat(sandbox): add ChatArea with input, drag-drop, attachments, group info"
```

---

### Task 19: SandboxApp root component

**Files:**
- Create: `src/components/sandbox/SandboxApp.tsx`

- [ ] **Step 1: Write SandboxApp**

```tsx
// src/components/sandbox/SandboxApp.tsx
import { useState, useCallback, useRef } from 'react';
import { animate } from 'framer-motion';
import type { Persona, Attachment, Message } from './types';
import { useConversations } from './useConversations';
import { useAutoNaming } from './useAutoNaming';
import { Sidebar } from './Sidebar';
import { ChatArea } from './ChatArea';
import { NewChatModal } from './NewChatModal';
import { FocusGroupModal } from './FocusGroupModal';

// Import all persona JSONs statically
const personaModules = import.meta.glob('/src/data/personas/*.json', { eager: true });
const ALL_PERSONAS: Persona[] = Object.values(personaModules).map((m: any) => m.default ?? m);

export function SandboxApp() {
  const {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    appendMessage,
    updateConversationMeta,
  } = useConversations();

  const [modal, setModal] = useState<'chat' | 'focus-group' | null>(null);
  const [displayTitle, setDisplayTitle] = useState('New conversation');
  const titleRef = useRef<string>('New conversation');

  // Backspace-retype animation
  const animateTitle = useCallback(async (from: string, to: string, setter: (t: string) => void) => {
    // Backspace
    for (let i = from.length; i >= 0; i--) {
      setter(from.slice(0, i) + (i > 0 ? '|' : ''));
      await new Promise(r => setTimeout(r, 30));
    }
    // Type in
    for (let i = 0; i <= to.length; i++) {
      setter(to.slice(0, i) + (i < to.length ? '|' : ''));
      await new Promise(r => setTimeout(r, 40));
    }
    setter(to);
  }, []);

  const handleTitleGenerated = useCallback(async (convId: string, title: string) => {
    if (convId !== activeId) return;
    const from = titleRef.current;
    titleRef.current = title;
    updateConversationMeta(convId, { title });
    await animateTitle(from, title, setDisplayTitle);
  }, [activeId, animateTitle, updateConversationMeta]);

  const handleDescriptionGenerated = useCallback((convId: string, description: string) => {
    updateConversationMeta(convId, { description });
  }, [updateConversationMeta]);

  useAutoNaming({
    conversation: activeConversation,
    onTitleGenerated: handleTitleGenerated,
    onDescriptionGenerated: handleDescriptionGenerated,
  });

  // Update display title when switching conversations
  const handleSelectConversation = useCallback((id: string) => {
    setActiveId(id);
    const conv = conversations.find(c => c.id === id);
    const t = conv?.title ?? 'New conversation';
    setDisplayTitle(t);
    titleRef.current = t;
  }, [conversations, setActiveId]);

  const handleStartChat = useCallback((personaId: string) => {
    const conv = createConversation('chat', [personaId]);
    setDisplayTitle('New conversation');
    titleRef.current = 'New conversation';
    setModal(null);
  }, [createConversation]);

  const handleStartFocusGroup = useCallback((personaIds: string[]) => {
    const conv = createConversation('focus-group', personaIds);
    setDisplayTitle('New conversation');
    titleRef.current = 'New conversation';
    setModal(null);
  }, [createConversation]);

  const handleSendMessage = useCallback(async (content: string, attachments: Attachment[]) => {
    if (!activeConversation) return;

    const userMessage: Message = { role: 'user', content, attachments };
    appendMessage(activeConversation.id, userMessage);

    const allMessages = [...activeConversation.messages, userMessage];
    const isFocusGroup = activeConversation.type === 'focus-group';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConversation.id,
          personaIds: activeConversation.personaIds,
          messages: allMessages.map(m => ({ role: m.role, content: m.content })),
          attachments: attachments.map(a => ({ type: a.type, data: a.data })),
          mode: isFocusGroup ? 'focus-group' : 'chat',
        }),
      });

      if (isFocusGroup) {
        const { content: raw } = await res.json();
        // Parse "**[Name]**\n[text]" segments
        const segments = raw.split(/\n\n(?=\*\*)/);
        for (const seg of segments) {
          const match = seg.match(/^\*\*(.+?)\*\*\n([\s\S]+)$/);
          if (match) {
            const personaName = match[1].trim();
            const text = match[2].trim();
            const persona = ALL_PERSONAS.find(p => p.identity.name === personaName);
            const assistantMsg: Message = { role: 'assistant', personaId: persona?.id, content: text };
            appendMessage(activeConversation.id, assistantMsg);
          }
        }
      } else {
        // SSE streaming
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        const personaId = activeConversation.personaIds[0];

        // Add placeholder message
        const placeholderMsg: Message = { role: 'assistant', personaId, content: '' };
        appendMessage(activeConversation.id, placeholderMsg);
        const msgIndex = activeConversation.messages.length + 1;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              try {
                const { text } = JSON.parse(data);
                accumulated += text;
                // Update the last assistant message in place
                // Re-append with accumulated content
              } catch {/* skip */}
            }
          }
        }

        // Final message
        const finalMsg: Message = { role: 'assistant', personaId, content: accumulated };
        appendMessage(activeConversation.id, finalMsg);
      }
    } catch {
      // silent error — could add toast here
    }
  }, [activeConversation, appendMessage]);

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      fontFamily: "'IBM Plex Sans', sans-serif", background: '#fff', overflow: 'hidden',
    }}>
      {/* Topbar */}
      <div style={{
        height: 48, borderBottom: '1px solid rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16, flexShrink: 0,
      }}>
        <a href="/tools" style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
          ← Back to Magic
        </a>
        <div style={{ width: 1, height: 16, background: 'rgba(0,0,0,0.1)' }} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          <span style={{ color: '#E4002B' }}>Synthetic Personas</span> Sandbox
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.3)', fontFamily: 'monospace' }}>
          / tools / sandbox
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          personas={ALL_PERSONAS}
          onSelect={handleSelectConversation}
          onNewChat={() => setModal('chat')}
          onNewFocusGroup={() => setModal('focus-group')}
        />

        {activeConversation ? (
          <ChatArea
            conversation={activeConversation}
            personas={ALL_PERSONAS}
            title={displayTitle}
            onSendMessage={handleSendMessage}
            onTitleChange={title => {
              titleRef.current = title;
              setDisplayTitle(title);
              updateConversationMeta(activeConversation.id, { title });
            }}
          />
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,0,0,0.3)', fontSize: 14 }}>
            Select a conversation or start a new one
          </div>
        )}
      </div>

      {modal === 'chat' && (
        <NewChatModal personas={ALL_PERSONAS} onStart={handleStartChat} onClose={() => setModal(null)} />
      )}
      {modal === 'focus-group' && (
        <FocusGroupModal personas={ALL_PERSONAS} onStart={handleStartFocusGroup} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/sandbox/SandboxApp.tsx
git commit -m "feat(sandbox): add SandboxApp root component"
```

---

### Task 20: sandbox.astro page

**Files:**
- Modify: `src/pages/tools/sandbox.astro`

- [ ] **Step 1: Replace sandbox.astro**

```astro
---
// src/pages/tools/sandbox.astro
// Auth is handled by middleware — if we reach here, the user is authenticated.
export const prerender = false;
---
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Synthetic Personas Sandbox — SIT Magic</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { height: 100%; overflow: hidden; }
    body { font-family: 'IBM Plex Sans', sans-serif; background: #fff; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
    import { createElement } from 'react';
    import { createRoot } from 'react-dom/client';
    import { SandboxApp } from '../components/sandbox/SandboxApp';
    createRoot(document.getElementById('root')).render(createElement(SandboxApp));
  </script>
</body>
</html>
```

Wait — Astro handles React differently. Use the Astro component syntax:

```astro
---
// src/pages/tools/sandbox.astro
import { SandboxApp } from '../../components/sandbox/SandboxApp';
export const prerender = false;
---
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Synthetic Personas Sandbox — SIT Magic</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; overflow: hidden; }
    body { font-family: 'IBM Plex Sans', sans-serif; background: #fff; }
  </style>
</head>
<body>
  <SandboxApp client:only="react" />
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/tools/sandbox.astro
git commit -m "feat(sandbox): wire sandbox.astro shell page"
```

---

### Task 21: Streaming fix — update in-flight message

The `handleSendMessage` in SandboxApp has a placeholder approach that appends the final message after streaming, but doubles the message. Fix: stream into a mutable ref and update the last message, not append.

**Files:**
- Modify: `src/components/sandbox/SandboxApp.tsx`
- Modify: `src/components/sandbox/useConversations.ts`

- [ ] **Step 1: Add `updateLastMessage` to useConversations**

In `src/components/sandbox/useConversations.ts`, add:

```typescript
const updateLastMessage = useCallback((convId: string, content: string) => {
  setConversations(prev => {
    const conv = prev.find(c => c.id === convId);
    if (!conv || conv.messages.length === 0) return prev;
    const messages = [...conv.messages];
    messages[messages.length - 1] = { ...messages[messages.length - 1], content };
    const updated = { ...conv, messages, updatedAt: Date.now() };
    const next = upsertConversation(updated);
    return next;
  });
}, []);
```

Add it to the return value of `useConversations`.

- [ ] **Step 2: Update SandboxApp streaming to use updateLastMessage**

Replace the streaming block in `handleSendMessage`:

```typescript
// SSE streaming
const reader = res.body!.getReader();
const decoder = new TextDecoder();
let buffer = '';
let accumulated = '';
const personaId = activeConversation.personaIds[0];

// Add empty placeholder
appendMessage(activeConversation.id, { role: 'assistant', personaId, content: '' });

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split('\n');
  buffer = lines.pop() ?? '';
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6);
      if (data === '[DONE]') break;
      try {
        const { text } = JSON.parse(data);
        accumulated += text;
        updateLastMessage(activeConversation.id, accumulated);
      } catch {/* skip */}
    }
  }
}
```

Remove the duplicate `appendMessage` at the end of the streaming block.

- [ ] **Step 3: Commit**

```bash
git add src/components/sandbox/SandboxApp.tsx src/components/sandbox/useConversations.ts
git commit -m "fix(sandbox): stream tokens into last message instead of double-appending"
```

---

### Task 22: Smoke test — local dev

**Files:** none

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Visit `/tools/sandbox` in browser**

Expected: password gate renders

- [ ] **Step 3: Enter password `sit-sandbox`**

Expected: redirects into sandbox, topbar visible, sidebar with "+ New chat" and "⊕ Focus group"

- [ ] **Step 4: Click "+ New chat"**

Expected: modal opens, profile panel on left shows Career Switcher profile, list on right shows personas

- [ ] **Step 5: Select a persona and click "Start chat →"**

Expected: modal closes, conversation appears in sidebar, chat header shows "New conversation", persona avatars on right

- [ ] **Step 6: Type a message and send**

Expected: user bubble appears right-aligned, typing indicator appears, persona response streams in from left

- [ ] **Step 7: After 2 messages, title animates**

Expected: backspace-retype animation plays, title changes from "New conversation" to generated title

- [ ] **Step 8: Click "⊕ Focus group"**

Expected: focus group modal with checkboxes, "Start focus group" disabled until 2+ selected

- [ ] **Step 9: Select 2 personas and start**

Expected: focus group chat opens, stacked avatars in header, multiple persona responses in thread

---

### Task 23: Figma attachment smoke test

- [ ] **Step 1: Add `FIGMA_ACCESS_TOKEN` to wrangler.jsonc**

(Already done in Task 4 — replace `your-figma-token-here` with an actual token or skip if not available)

- [ ] **Step 2: In a chat, click the Figma logo icon**

Expected: Figma URL input appears below the message area

- [ ] **Step 3: Paste a Figma frame URL and press Attach**

Expected: a card appears in the attachments preview, then sends with next message; persona sees and responds to the design

---

### Task 24: Final commit

- [ ] **Step 1: Run build**

```bash
npm run build
```

Expected: no TypeScript errors, build completes

- [ ] **Step 2: Commit any remaining changes**

```bash
git add -A
git commit -m "chore(sandbox): cleanup and build verification"
```

---

## Self-Review

### Spec coverage check

| Spec requirement | Task |
|---|---|
| CLI script reads DOCXs, groups by cohort | Task 6 |
| Archetype JSON schema (all fields) | Tasks 2, 5, 6 |
| Password gate, session cookie 7 days | Task 4 |
| `/api/chat` SSE streaming | Task 7 |
| `/api/chat` focus group non-streaming | Task 7 |
| `/api/figma-screenshot` | Task 8 |
| Attachments as image content blocks | Tasks 7, 18 |
| Auto-naming after 2 turns (title) | Tasks 9, 15 |
| Auto-naming after 4 turns (description) | Tasks 9, 15 |
| Backspace-retype animation | Task 19 |
| localStorage max 50 | Task 3 |
| Two-panel layout | Tasks 17, 18, 19, 20 |
| Topbar: ← Back to Magic, title, breadcrumb | Task 19 |
| Sidebar: CONVERSATIONS label, + New chat, ⊕ Focus group | Task 17 |
| NewChatModal: split layout, profile left, single-select right | Task 11 |
| FocusGroupModal: split layout, CSS checkboxes, stacked avatars | Task 12 |
| GroupInfoDialog: editable title, description, expandable members | Task 16 |
| PersonaProfile: all sections including Spiral | Task 10 |
| MessageBubble: user right, persona left, sender label | Task 13 |
| FigmaCard: screenshot preview + filename | Task 13 |
| TypingIndicator: animated dots | Task 13 |
| Drag-and-drop attachment | Task 18 |
| Color key system (red/blue/green/slate) | Task 2 |
| `colorKey` assigned at generation time, rotated | Task 6 |
| ANTHROPIC_API_KEY, SANDBOX_PASSWORD, FIGMA_ACCESS_TOKEN env vars | Tasks 4, 7, 8 |
