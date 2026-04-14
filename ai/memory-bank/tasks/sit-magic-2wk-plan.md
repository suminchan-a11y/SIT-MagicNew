# SIT Magic -- 2-Week Project Plan (W15-W16)

**Period**: Tue 7 Apr -- Thu 17 Apr 2026
**Team**: Ethan (E), Sumin (S)
**Stack**: Astro 6 + Cloudflare Pages + Tailwind v4
**Status at start**: Scaffold complete, 7 routes stubbed, dual-mode working, fonts loaded.
**Today**: Tuesday 7 Apr

---

## How We Work (per section)

Each section follows a sequential pipeline:

```
E: Write Story --> S: Design in Figma --> E: Componentise --> E+S: Develop --> E+S: Polish
```

**Exception**: U4I and Our Brand skip the "Write Story" step -- Sumin designs directly from the brand playbook (ready Fri 11 Apr).

This means natural gaps exist. When Ethan is waiting on Sumin's designs, he works on stories for the next section, componentisation prep, machine-readable docs, or rests.

---

## Week 1 (W15): 7-11 Apr -- "Stories + FoC Pipeline"

| Day | Ethan | Sumin | Handoff / Notes |
|-----|-------|-------|-----------------|
| **Tue 7** | UT interviews: Glenston + Tristen (PWEB). Reduced availability. | Brand playbook work (separate project) | Ethan mostly unavailable for Magic |
| **Wed 8** | UT interview: Kelvin (morning). Afternoon: **Write FoC story** -- narrative arc, wireframes, vision for how FoC is presented in Magic. Source: sit-foc data.js + findings.md | Brand playbook work continues | Reduced availability day for E |
| **Thu 9** | **Finish FoC story + wireframes**. Begin componentisation prep: map sit-foc 16 modules to Astro component structure, decide carry-over vs. summarise | Brand playbook work continues | E protects this as a flow day |
| **Fri 10** | **Hand off FoC story to Sumin**. Port FoC data into `data/foc/` as structured files. Write `/docs/foc.md` agent-mode docs. Rest if energy low. | Brand playbook work -- **target delivery end of day** | **Handoff 1**: FoC story E-->S. **Milestone**: Brand playbook draft delivered |

**W15 Milestones**:
- FoC story + wireframes complete (E)
- FoC data layer ported to `data/foc/` (E)
- Brand playbook draft delivered (S) -- unblocks U4I and Our Brand

---

## Week 2 (W16): 14-17 Apr -- "Design + Build"

The three pipelines run in parallel where possible. Sumin designs FoC (from Fri handoff) while also starting U4I/Our Brand (from playbook). Ethan componentises and develops as designs land.

| Day | Ethan | Sumin | Handoff / Notes |
|-----|-------|-------|-----------------|
| **Mon 14** | **Componentise FoC** (if S started over weekend or has early sketches). Otherwise: write Tools/Validation story + wireframes. UT synthesis from 6 interviews (half-day, don't rabbit-hole). | **Design FoC** in Figma (from Fri story handoff). **Start U4I design** from brand playbook (no story needed). | S can work FoC + U4I in parallel since U4I needs no story from E |
| **Tue 15** | **Develop FoC** with Claude Code (from S's design). Write **Tools/Sandbox story** (needs UT transcripts -- available from PWEB). Reduced availability: PWEB UT interviews. | **Finish FoC design**, hand off to E. Continue **U4I design**. **Start Our Brand design** from brand playbook (no story needed). | **Handoff 2**: FoC design S-->E. Reduced availability day for E (PWEB interviews) |
| **Wed 16** | **Develop FoC** continued. **Componentise + develop U4I** (from S's design). Write **Tools/Connect story** (lightweight, mostly docs). Reduced availability: PWEB UT interviews. | **Finish U4I design**, hand off. **Finish Our Brand design**, hand off. Start **Tools/Validation design** (from E's Mon story). | **Handoff 3**: U4I design S-->E. **Handoff 4**: Our Brand design S-->E. Reduced availability day for E |
| **Thu 17** | AM: **Develop Our Brand** (from S's design). **Build Tools pages** (Validation UI shell, Connect static page, Sandbox persona viewer with 2-3 personas). PM: **E+S polish jam** -- FoC micro-interactions, U4I delight, responsive fixes. Final deploy to Cloudflare Pages. | AM: **Develop U4I** with Claude Code. **Develop Our Brand** with Claude Code. PM: **E+S polish jam** together. Final walkthrough all 7 routes. | **Deadline day**. Polish is time-boxed. Ship what's ready. |

---

## Detailed Pipeline View

Shows the sequential flow per section across the 2 weeks:

### FoC (Priority 1)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story + wireframes | E | Wed 8 - Fri 10 | sit-foc data.js, findings.md |
| Design in Figma | S | Mon 14 - Tue 15 | FoC story + wireframes |
| Componentise | E | Mon 14 (if early) or Tue 15 | FoC Figma design |
| Develop | E+S | Tue 15 - Wed 16 | Components + design |
| Polish | E+S | Thu 17 PM | Working page |

### U4I Landing (Priority 2)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story | -- | Skipped | Brand playbook IS the story |
| Design in Figma | S | Mon 14 - Wed 16 | Brand playbook (delivered Fri 10) |
| Componentise | E | Wed 16 | U4I Figma design |
| Develop | E+S | Wed 16 - Thu 17 | Components + design |
| Polish | E+S | Thu 17 PM | Working page |

### Our Brand (Priority 3)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story | -- | Skipped | Brand playbook IS the story |
| Design in Figma | S | Tue 15 - Wed 16 | Brand playbook |
| Componentise | E | Wed 16 - Thu 17 | Our Brand Figma design |
| Develop | E+S | Thu 17 | Components + design |
| Polish | E+S | Thu 17 PM (if time) | Working page |

### Tools/Validation (Priority 4)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story + wireframes | E | Mon 14 | Brand voice guidelines |
| Design in Figma | S | Wed 16 - Thu 17 | Validation wireframes |
| Develop (UI shell) | E | Thu 17 | Placeholder rules, design |

### Tools/Sandbox (Priority 5)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story | E | Tue 15 | UT transcripts from PWEB |
| Develop (persona viewer) | E | Thu 17 | 2-3 synthetic personas from UT synthesis |

### Tools/Connect (Priority 6)
| Phase | Who | When | Input |
|-------|-----|------|-------|
| Write story | E | Wed 16 | llms.txt spec, existing docs |
| Develop (static page) | E | Thu 17 | Lightweight -- mostly content |

---

## Milestones

| Date | Milestone | Owner | Confidence |
|------|-----------|-------|------------|
| Fri 10 Apr | FoC story + wireframes complete | E | High -- no dependencies |
| Fri 10 Apr | Brand playbook draft delivered | S | Medium -- per meeting notes "done by this week" |
| Fri 10 Apr | FoC data layer ported to Astro | E | High |
| Tue 15 Apr | FoC designed in Figma | S | High -- story handed off Fri |
| Wed 16 Apr | FoC developed and functional | E+S | Medium -- depends on design handoff timing |
| Wed 16 Apr | U4I + Our Brand designed in Figma | S | Medium -- depends on playbook delivery |
| Thu 17 Apr | All 7 routes live with V1 content | E+S | Medium -- cascading dependency on brand playbook |
| Thu 17 Apr | Deployed to Cloudflare Pages | E+S | High -- infra already working |

---

## Risk Flags

### 1. Brand playbook delayed past Fri 10 (HIGHEST RISK)
U4I and Our Brand designs cannot start without it. This cascades into W16 -- Sumin loses 3 design days.
**Mitigation**: If playbook slips to Mon/Tue, Sumin prioritises FoC design first (unblocked) while finishing playbook. U4I and Our Brand compress into Wed-Thu. Our Brand may ship as a skeleton.

### 2. Sumin's design throughput in W16
Sumin needs to design FoC + U4I + Our Brand + Validation in 4 days. That is aggressive.
**Mitigation**: FoC and U4I are the must-haves. Our Brand is a should-have. Validation design is a nice-to-have -- Ethan can build the UI shell from his own wireframes if Sumin's design doesn't land.

### 3. Ethan's reduced availability Tue-Wed W16
PWEB UT interviews eat into development time on the two most critical build days.
**Mitigation**: These are partial days, not full blackouts. Ethan front-loads componentisation work to Mon 14 and does development in the gaps. Claude Code handles much of the implementation.

### 4. Thu 17 is overloaded
Our Brand development, Tools pages, polish jam, and deployment all land on deadline day.
**Mitigation**: Strict triage. Priority order: FoC polished > U4I functional > Our Brand functional > Tools have shells. Connect and Sandbox are lightweight static pages. Polish jam is time-boxed to 2 hours max.

### 5. Burnout (Ethan)
W15 has interviews Tue-Wed, W16 has interviews Tue-Wed again. Story-writing is creative work that drains differently than coding.
**Mitigation**: W15 Thu is a protected flow day. Fri is lighter (data porting + docs, not creative). Natural gaps from waiting on Sumin's designs create breathing room. The sequential workflow is actually kind -- it prevents Ethan from overworking.

### 6. FoC migration scope
16 modules at ~4,900 lines. The story-writing phase forces Ethan to make editorial decisions (carry-over vs. summarise) before development, which is healthier than trying to port everything.
**Mitigation**: Story phase explicitly includes scoping. Not every sit-foc module needs a 1:1 representation in Magic.

---

## What Is Intentionally Deferred

- Full Validation tool with real instruction sets (needs finalized brand voice)
- Sandbox with all 12 participant personas (need remaining interviews)
- Tools/Sandbox and Tools/Connect Figma designs (built from wireframes only)
- Animation/motion work beyond basic transitions (except polish jam)
- SEO, analytics, content revision cycles (W17+)

---

## Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 7 Apr | Sequential pipeline: story --> design --> componentise --> develop --> polish | Reflects how E+S actually work. Prevents misaligned assumptions. |
| 7 Apr | U4I + Our Brand skip story phase, design from brand playbook | Storylines already exist in playbook deck. Saves 2 days of story-writing. |
| 7 Apr | Deadline is Thu 17, not Fri 18 | Per project constraints. |
| 7 Apr | FoC is priority 1 because it has zero dependencies | Ethan can write the story immediately. Longest pipeline = start first. |
| 7 Apr | Tools pages are lower priority and may ship as shells | Sequential handoffs mean time compresses at the end. Tools are the cut line. |
| 7 Apr | Natural gaps in pipeline used for rest, docs, or componentisation prep | Burnout management. The workflow creates breathing room by design. |
