# SIT Magic

A dual-mode client account page for SIT (Singapore Institute of Technology) — a polished showcase website with a visible machine-readable docs layer for AI agents.

**Human mode** — navigable showcase with animations and micro-interactions  
**Agent mode** — static markdown docs + `llms.txt` that agents download and execute locally

**Stack:** Astro 6 · Tailwind v4 · Cloudflare Pages  
**Repo:** `etcer-aleph/sit-magic` (private)  
**Team:** Ethan (story, IA, implementation, AI tools) · Sumin (visual design in Figma)

---

## For humans

### Get started

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # builds to dist/
npm run preview   # preview production build locally
```

Node ≥ 22.12 required.

### Repo structure

```
src/
  pages/          # Astro routes — one file per URL
    index.astro   # Homepage (/)
    foc.astro     # Future of Communications (/foc)
    brand.astro   # Our Brand (/brand)
    tools/        # Tools section
  components/     # Shared Astro/UI components
  layouts/        # Page shell layouts
  styles/         # Global CSS + Tailwind theme
data/             # Structured content files (JSON/TS) per section
public/
  docs/           # Machine-mode markdown (served at /docs/)
  assets/         # Images, fonts
  prototype.html  # Active design prototype — reference only, not production
docs/             # Design specs + plans (not publicly served)
ai/               # Claude memory bank, session logs, planning docs
```

### Routes

| URL | Section | Status |
|-----|---------|--------|
| `/` | Homepage — 4-screen index | Prototype |
| `/foc` | Future of Communications | Prototype |
| `/brand` | Our Brand | Stub |
| `/tools` | Tools overview | Stub |
| `/tools/validation` | Quality Gate demos | Stub |
| `/tools/sandbox` | Agent Sandbox | Stub |
| `/tools/connect` | How to plug in | Stub |
| `/docs/foc.md` | FoC agent knowledge doc | Live |
| `/llms.txt` | Master index for agents | Live |

### Prototype

`/prototype.html` is the active design sandbox — interactions are built here first, then ported to Astro components. It is a staging reference, not the production page.

### Branching

- `main` → auto-deploys to production on Cloudflare Pages
- Work in feature branches, PR into main
- Naming: `feat/section-name`, `fix/description`

---

## For Claude agents

Read `CLAUDE.md` first — it has the full architecture, current handoff state, and gotchas.

### Key files

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Start here. Stack gotchas, architecture, current handoff. |
| `docs/superpowers/specs/2026-04-06-sit-magic-design.md` | Full design spec |
| `docs/superpowers/plans/2026-04-06-sit-magic.md` | Implementation plan |
| `public/docs/foc.md` | FoC agent knowledge doc — stable identifiers, structured content |
| `public/llms.txt` | Master index for agent discovery |
| `public/prototype.html` | Active design prototype — read to understand current visual direction |

### Vault context

Project hub: `/Users/ethan/Vault/01 Projects/Work/SIT/Magic.md`  
FoC story (human-mode narrative source): `/Users/ethan/Vault/01 Projects/Work/SIT/FoC Story.md`  
FoC agent doc (source of truth): `/Users/ethan/Vault/01 Projects/Work/SIT/Magic/For Agents/foc.md`

### What not to do

- Do not edit `public/docs/foc.md` without also updating the vault source at `Magic/For Agents/foc.md` — they must stay in sync
- Do not rewrite FoC body copy unilaterally — story tightening is collaborative
- Do not add npm dependencies without checking if Astro or Tailwind already covers it
- Do not change `output: 'server'` in `astro.config.mjs` — Cloudflare adapter requires it
- Do not use symlinks anywhere — Cloudflare build breaks on them (use file copies)

### Dual-mode pattern

Pages toggle between human and agent mode via `data-view-mode="human|agent"` on `<html>`. CSS handles visibility. JS toggles the attribute. No server logic — entirely client-side.

### Deploy

Cloudflare Pages auto-deploys on push to `main`. Build command: `npm run build`. Output: `dist/client`.

To deploy manually:
```sh
npx wrangler pages deploy dist/client --project-name=sit-magic
```
