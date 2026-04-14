#!/usr/bin/env node
/**
 * sync-docs.js
 *
 * Converts the agent knowledge docs (u4i.md, foc.md, brand.md) from
 * docs/ into the HTML format embedded in public/index.html and
 * public/prototype.html, then patches those files in place.
 *
 * Run: node scripts/sync-docs.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const HTML_FILES = [
  path.join(ROOT, 'public', 'index.html'),
  path.join(ROOT, 'public', 'prototype.html'),
];

// ─── Markdown → HTML converter ───────────────────────────────────────────────

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMarkdown(str) {
  // Escape HTML entities first
  str = escHtml(str);
  // Bold-italic ***text***
  str = str.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold **text**
  str = str.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  str = str.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Inline code `text`
  str = str.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Markdown links [text](url) — render as md-link span (no external href)
  str = str.replace(/\[([^\]]+)\]\([^)]+\)/g, '<span class="md-link">$1</span>');
  return str;
}

function convertMarkdown(md) {
  // Strip YAML frontmatter
  md = md.replace(/^---[\s\S]*?---\n/, '');

  const lines = md.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line — skip
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      out.push('<hr class="md-hr">');
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      out.push(`<div class="md-h3">${escHtml(line)}</div>`);
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      out.push(`<div class="md-h2">${escHtml(line)}</div>`);
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      out.push(`<div class="md-h1">${escHtml(line)}</div>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const content = line.slice(2);
      out.push(`<blockquote class="md-blockquote">${inlineMarkdown(content)}</blockquote>`);
      i++;
      continue;
    }

    // Table — collect all consecutive table lines
    if (line.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      // Remove separator row (---|---|---)
      const rows = tableLines.filter(r => !r.match(/^\|[-: |]+\|$/));
      const [headerRow, ...bodyRows] = rows;

      const parseCells = (row) =>
        row.split('|').slice(1, -1).map(c => c.trim());

      const headerCells = parseCells(headerRow)
        .map(c => `<th>${inlineMarkdown(c)}</th>`)
        .join('');

      const bodyHtml = bodyRows
        .map(r => {
          const cells = parseCells(r)
            .map(c => `<td>${inlineMarkdown(c)}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('\n');

      out.push(
        `<table class="md-table"><thead><tr>${headerCells}</tr></thead><tbody>\n${bodyHtml}\n</tbody></table>`
      );
      continue;
    }

    // Unordered list — collect consecutive list items
    if (/^\s*[-*] /.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) {
        const content = lines[i].replace(/^\s*[-*] /, '');
        items.push(`  <li>${inlineMarkdown(content)}</li>`);
        i++;
      }
      out.push(`<ul class="md-list">\n${items.join('\n')}\n</ul>`);
      continue;
    }

    // Regular paragraph
    out.push(`<div class="md-p">${inlineMarkdown(line)}</div>`);
    i++;
  }

  return out.join('\n');
}

// ─── Patch index.html ────────────────────────────────────────────────────────

/**
 * Replaces the `content: \`...\`` value inside a named doc block.
 * Matches: '/key.md': {\n      name: '...',\n      content: `...`\n    }
 */
function patchDocBlock(html, key, newContent) {
  // Escape backticks and ${ in the content so it's safe inside a template literal
  const escaped = newContent
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');

  // Match from the key declaration through the closing backtick of content
  // The pattern: '/<key>': {\n      name: '<anything>',\n      content: `<ANYTHING>`
  const keyEscaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `('${keyEscaped}'\\s*:\\s*\\{[^}]*?content\\s*:\\s*\`)([\\s\\S]*?)(\`\\s*\\})`,
    'g'
  );

  let matched = false;
  const result = html.replace(pattern, (_, p1, _p2, p3) => {
    matched = true;
    return `${p1}${escaped}${p3}`;
  });
  if (!matched) {
    console.warn(`  ⚠️  No match found for key: ${key}`);
  }
  return result;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const docs = [
  { key: '/u4i.md',   file: 'u4i.md'   },
  { key: '/foc.md',   file: 'foc.md'   },
  { key: '/brand.md', file: 'brand.md' },
];

// Convert each doc
const converted = {};
for (const { key, file } of docs) {
  const mdPath = path.join(DOCS_DIR, file);
  if (!fs.existsSync(mdPath)) {
    console.warn(`  ⚠️  Not found, skipping: ${mdPath}`);
    continue;
  }
  const md = fs.readFileSync(mdPath, 'utf8');
  converted[key] = convertMarkdown(md);
  console.log(`  ✓ Converted ${file} (${converted[key].length} chars)`);
}

// Patch each HTML file
for (const htmlFile of HTML_FILES) {
  if (!fs.existsSync(htmlFile)) {
    console.warn(`  ⚠️  HTML file not found: ${htmlFile}`);
    continue;
  }
  let html = fs.readFileSync(htmlFile, 'utf8');
  for (const { key } of docs) {
    if (converted[key]) {
      html = patchDocBlock(html, key, converted[key]);
    }
  }
  fs.writeFileSync(htmlFile, html, 'utf8');
  console.log(`  ✓ Patched ${path.relative(ROOT, htmlFile)}`);
}

console.log('\nDone. Reload the browser to see updated content.');
