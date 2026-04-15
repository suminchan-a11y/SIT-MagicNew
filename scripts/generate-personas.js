#!/usr/bin/env node
// scripts/generate-personas.js
// Usage: node scripts/generate-personas.js --input ../sit-ut/ --output src/data/personas/

import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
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
  const ext = extname(filePath).toLowerCase();
  if (ext === '.docx') {
    const buffer = await readFile(filePath);
    const { value } = await mammoth.extractRawText({ buffer });
    return value.trim();
  }
  // .md and .txt — read as plain text
  return (await readFile(filePath, 'utf8')).trim();
}

const COHORT_MAP = {
  farah: 'CET', 'wei xian': 'CET', izzati: 'CET', tobias: 'CET', debra: 'CET', claudia: 'CET',
  glenton: 'PET', lydia: 'PET', tristen: 'PET', kelvin: 'PET', fizah: 'PET',
};

function detectCohort(filename) {
  const lower = filename.toLowerCase().replace(/\.[^.]+$/, ''); // strip extension
  // Check explicit map first (match by first word / full name)
  for (const [name, cohort] of Object.entries(COHORT_MAP)) {
    if (lower.startsWith(name) || lower.includes(name)) return cohort;
  }
  // Fallback to inline label
  if (lower.includes('cet')) return 'CET';
  if (lower.includes('pet')) return 'PET';
  return 'CET';
}

function makeInitials(name) {
  // "The Career Switcher" → "CS"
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
    "description": "2–3 sentence profile, written in third person ('They are...')",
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

  const files = (await readdir(inputDir)).filter(f => ['.docx', '.md', '.txt'].includes(extname(f).toLowerCase()));
  if (files.length === 0) {
    console.error(`No .docx/.md/.txt files found in ${inputDir}`);
    process.exit(1);
  }

  console.log(`Found ${files.length} transcript(s)`);

  // Group by cohort
  const groups = { CET: [], PET: [] };
  for (const file of files) {
    const cohort = detectCohort(file);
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
