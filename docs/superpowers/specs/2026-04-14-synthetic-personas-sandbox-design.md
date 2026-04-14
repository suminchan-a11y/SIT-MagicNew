# Synthetic Personas Sandbox — Design Spec

**Date:** 2026-04-14  
**Branch:** `feature/synthetic-personas`  
**Status:** Approved for implementation

---

## Overview

A password-gated chat interface at `/tools/sandbox` that lets the SIT team run 1:1 and focus group conversations with AI-powered synthetic personas derived from SIT usability testing transcripts. Personas respond in character to questions, images, and Figma designs.

---

## Decisions Log

| Decision | Choice | Rationale |
|---|---|---|
| Who uses it | SIT team + client, password-gated | Not public; no individual accounts needed |
| Persona generation | One-time CLI, re-runnable | Fixed dataset; no runtime cost |
| Persona type | Cluster archetypes (not individuals) | Surfaces behavioural patterns; richer conversation partners |
| Conversation persistence | localStorage | Per-browser privacy; zero infrastructure |
| API key storage | Cloudflare env var | Server-side only; never exposed to client |

---

## Persona Generation Pipeline

### CLI Script — `scripts/generate-personas.js`

Run manually when new transcripts are added:

```
node scripts/generate-personas.js --input ../sit-ut/ --output src/data/personas/
```

**Process:**
1. Reads all `.docx` files from the input directory using a DOCX parser
2. Extracts transcript text per participant, tags with cohort (CET / PET) based on filename metadata
3. Groups transcripts by cohort, batches into two synthesis calls (CET group, PET group)
4. Calls Anthropic API (`claude-opus-4-6`) with the archetype synthesis prompt
5. Generates 2–3 cluster archetypes per cohort (4–6 total)
6. Writes one JSON file per archetype to `src/data/personas/`

### Archetype Schema

Each persona JSON file follows this structure:

```json
{
  "id": "cet-career-switcher",
  "cohort": "CET",
  "initials": "CS",
  "colorKey": "red",
  "identity": {
    "name": "The Career Switcher",
    "kicker": "Upskilling to escape a career that no longer fits",
    "description": "...",
    "demographics": "30–42 · Mid-career professional"
  },
  "influences": ["...", "...", "..."],
  "livedExperience": "...",
  "behaviours": ["...", "...", "..."],
  "barriers": ["...", "...", "..."],
  "motivations": ["...", "...", "..."],
  "goals": ["...", "...", "..."],
  "habits": ["...", "...", "..."],
  "spiral": [
    { "step": 1, "text": "..." },
    { "step": 2, "text": "..." },
    { "step": 3, "text": "..." },
    { "step": 4, "text": "..." }
  ]
}
```

`colorKey` maps to a colour assignment in the UI (`red`, `blue`, `green`, `slate`) — assigned at generation time, rotated across archetypes.

---

## Auth

Simple password gate on `/tools/sandbox`. Implemented as a server-side Astro middleware check against a `SANDBOX_PASSWORD` Cloudflare env var. On failure, renders a full-page password prompt. On success, sets a session cookie valid for 7 days.

---

## Architecture

```
src/
  pages/
    tools/
      sandbox.astro          ← password-gated shell page (SSR)
  components/
    sandbox/
      SandboxApp.tsx          ← root React component (client:only)
      Sidebar.tsx             ← conversation list + new chat/group buttons
      ChatArea.tsx            ← header + messages + input
      NewChatModal.tsx        ← single-select persona picker with profile panel
      FocusGroupModal.tsx     ← multi-select persona picker with profile panel
      PersonaProfile.tsx      ← shared profile detail panel (used in both modals)
      GroupInfoDialog.tsx     ← click-header dialog (auto title + members)
      MessageBubble.tsx       ← user and persona message rendering
      FigmaCard.tsx           ← Figma attachment preview card
      TypingIndicator.tsx     ← animated dots while persona is composing
  data/
    personas/
      cet-career-switcher.json
      cet-credential-collector.json
      pet-direct-applicant.json
      pet-careful-researcher.json
      ...

src/pages/api/
  chat.ts                    ← Cloudflare Worker: proxies to Anthropic, streams response
  figma-screenshot.ts        ← Cloudflare Worker: fetches Figma frame screenshot
```

---

## UI Design

### Layout

Two-panel, light mode, full viewport height.

**Topbar (48px):**  
`← Back to Magic` button (returns to `/tools`) | divider | `Synthetic Personas Sandbox` title with red accent | `/ tools / sandbox` monospace breadcrumb. No navigation links.

**Sidebar (220px):**  
- Section label: `CONVERSATIONS`  
- `+ New chat` button (red tint border)  
- `⊕ Focus group` button (neutral)  
- Scrollable conversation list — each item shows auto-generated title, archetype name (or "Focus group") + relative timestamp. Active item highlighted red.  
- No persona component in the sidebar.

**Chat area (flex: 1):**  
- Header: auto-generated conversation title (displays with backspace-typing animation as it forms) on the left; stacked persona avatars on the right. Clicking the header opens the Group Info dialog.  
- Message thread: user bubbles right-aligned (dark), persona bubbles left-aligned (white card). Each persona message prefixed with sender label (`The Career Switcher`). Figma attachments render as inline cards (screenshot preview + filename footer).  
- Input: `Message or drag and drop` placeholder, paperclip icon, Figma logo icon, `Send` button (red). Drag-and-drop anywhere on the chat area attaches files.

### New Chat Modal

Full-screen overlay (blurred backdrop). Wide split modal:

- **Left panel (380px):** Full persona profile — avatar, archetype name, kicker, demographics tag, then scrollable sections: Description, Influences, Behaviours, Barriers, The Spiral. Updates when a different persona is selected on the right.
- **Right panel:** Single-select list. Each row: avatar, archetype name, kicker, CET/PET tag. Clicking a row both selects it and previews the profile on the left.
- **Footer:** `Cancel` + `Start chat →`.

### Focus Group Modal

Same split layout as New Chat, with multi-select behaviour:

- **Right panel:** Each persona row has a CSS checkbox (red filled, L-shape checkmark — no emoji). Clicking a row toggles selection and previews the profile on the left. Header shows live `N selected` count.
- **Footer:** Live stacked avatars of selected personas + `N personas in this focus group` label, `Cancel`, `Start focus group →`. Button disabled until ≥ 2 personas selected.

### Group Info Dialog

Appears when user clicks the chat header. Modal overlay:

- Auto-generated conversation title (editable inline)
- Auto-generated session description (paragraph, generated after enough context is accumulated)
- Members list — each member is a clickable row that expands the `PersonaProfile` component inline below the member row (same profile content as the modal panels)

### Persona Avatars

Each archetype has a fixed `colorKey` assigned at generation. The colour system:

| Key | Background | Text | Usage |
|---|---|---|---|
| `red` | `rgba(228,0,43,0.1)` | `#E4002B` | First CET archetype |
| `blue` | `rgba(96,165,250,0.12)` | `#3b82f6` | Second CET archetype |
| `green` | `rgba(52,211,153,0.12)` | `#10b981` | First PET archetype |
| `slate` | `rgba(0,0,0,0.06)` | `rgba(0,0,0,0.5)` | Second PET archetype |

Avatar initials are the first two letters of significant words in the archetype name (e.g. `CS` for Career Switcher, `DA` for Direct Applicant).

---

## Chat Backend — `/api/chat`

Cloudflare Worker (Astro API route, SSR).

**Request:**
```json
{
  "conversationId": "uuid",
  "personaIds": ["cet-career-switcher"],
  "messages": [ { "role": "user|assistant", "content": "..." } ],
  "attachments": [ { "type": "image|pdf", "data": "base64" } ]
}
```

**Behaviour:**
1. Loads persona JSON for each `personaId`
2. Builds a system prompt that instructs Claude to embody the archetype — full profile injected verbatim
3. For focus groups, each persona responds in sequence in a single API call with a multi-persona system prompt; responses are tagged with the persona name
4. Calls `claude-sonnet-4-6` via the Anthropic SDK with streaming enabled
5. Streams tokens back to the client via SSE
6. After 2 user turns, generates a conversation title in a background call and returns it via a `meta` SSE event. After 4 user turns, generates the session description the same way.

**Attachments:** Images and PDFs are passed as `image` content blocks in the Anthropic messages array. Figma screenshots are fetched server-side before the chat call (see below) and treated identically to uploaded images.

**Env vars required:**
- `ANTHROPIC_API_KEY`
- `SANDBOX_PASSWORD`
- `FIGMA_ACCESS_TOKEN`

---

## Figma Screenshot — `/api/figma-screenshot`

**Request:** `POST { url: "https://figma.com/design/..." }`

**Behaviour:**
1. Parses `fileKey` and `nodeId` from the Figma URL
2. Calls the Figma REST API `/v1/images/:fileKey` with `ids=nodeId&format=png&scale=2`
3. Fetches the returned image URL and proxies the PNG bytes back to the client
4. Client encodes as base64 and includes in the next chat message as an attachment

---

## Conversation Persistence (localStorage)

Schema stored under key `sandbox_conversations`:

```json
[
  {
    "id": "uuid",
    "type": "chat|focus-group",
    "personaIds": ["cet-career-switcher"],
    "title": "Homepage first impression",
    "description": "...",
    "createdAt": 1234567890,
    "updatedAt": 1234567890,
    "messages": [
      { "role": "user", "content": "...", "attachments": [] },
      { "role": "assistant", "personaId": "cet-career-switcher", "content": "..." }
    ]
  }
]
```

Max 50 conversations retained; oldest pruned when limit exceeded.

---

## Auto-naming Behaviour

- Conversation title starts as `New conversation` 
- After 2 user turns, a background API call generates a 3–5 word title from the conversation context
- Title renders with a backspace-then-retype animation: the placeholder text is deleted character by character, then the new title types in
- The blinking cursor (SIT red, 2px wide) is visible during and briefly after the animation
- Same mechanism generates the Group Info description after 4 user turns

---

## Scope Boundary

This spec covers the Sandbox feature only. It does not include:

- Changes to the existing `/tools` index page (linking to sandbox is out of scope here)
- Agent-mode (machine-readable) versions of the sandbox — this is a human-only tool
- Any changes to the persona docs in `docs/tools/personas/` — those remain as-is until separately updated
