---
title: Future of Communications — Detailed Findings
version: "1.0"
last_updated: 2026-04-17
owner: Aleph Labs (for SIT)
status: approved
---

# Future of Communications — Detailed Findings

> Research evidence, stakeholder insights, landscape comparators, and macro trends underpinning the FoC strategy. Companion to `foc.md` (strategy & opportunity framework).

## Evidence Base

### Research Statistics

- BCG 2026: AI is a "once-in-a-generation opportunity" for higher education institutions ready to pursue end-to-end transformation
- McKinsey: Organisations excelling at personalisation generate **40% more revenue** than average performers
- McKinsey: **76% of customers** expect personalised interactions; **71%** say generic service frustrates them
- McKinsey: Organisations redesigning workflows alongside AI deployment see **3.6× greater EBIT impact** than those layering technology onto existing processes
- McKinsey: AI-powered "next best experience" capability enhances satisfaction **15–20%**, increases revenue **5–8%**, and reduces cost to serve **20–30%**
- Bain: True omnichannel strategies yield **23× higher customer satisfaction** compared to disconnected multichannel support

### Sources

- SIT Phase 2: Trends Analysis, Stakeholder Insights (Learners and Industry Partners), Digital Platforms Review, Social & EDM Review, Systems Review, Analysis Framework. Aleph Labs, 2025–2026.
- McKinsey & Company: "The State of AI," 2025; "The Value of Getting Personalisation Right," 2024; "Next Best Experience," 2024.
- Boston Consulting Group: "How AI Can Help Higher Education Capture a Once-in-a-Generation Opportunity," 2026.
- Bain & Company: Customer Experience Transformation and Omnichannel Strategy Research, 2025.
- Deloitte: "2025 Higher Education Trends," Center for Higher Education Excellence.

## Stakeholder Insights

### DTO (Digital Transformation Office)
- "One portal, one login" is the strategic direction
- Phased SSO rollout connecting SharePoint, D2L Brightspace, In4SIT, and CRM
- Service catalogue identified as the "closest organising artifact to map services across the student journey"

### CIT (Centre for IT)
- Cross-system behaviour stitching is technically feasible but requires governance alignment
- LMS traffic patterns (165K Google vs 10K intranet) indicate opportunity for deliberate entry architecture
- Identity layer connecting existing systems is the foundation for personalisation

### MARCOM (Marketing & Communications)
- Channel overlap across website, app, portal, and EDMs creates duplication risk
- "Without clear boundaries and rules for what goes where, any new channel can increase duplication and noise"
- Subject-line labelling and sender identity standards needed for EDM trust

### Faculty & Programme Leads
- Content ownership is distributed — divisions own their content and processes
- Shared standards (routing protocols, update cadences) needed to complement distributed ownership
- Decision-support tools at high-intent moments would reduce repetitive enquiry handling

### Learners (from user research)
- Students rely on seniors and classmates as primary navigation aid — informal networks fill gaps where guided navigation is absent
- Privacy matters — students are open to sharing but want control over what, how, and when
- Discovery is answer-first — key facts expected instantly via search and social
- Peer proof (student stories, ambassador content) is more trusted than institutional messaging

### Industry Partners (from user research)
- Cross-division engagement creates partner fatigue when contacts are uncoordinated
- Single point of contact or unified relationship view is the top request
- Self-service access to reports and engagement history would reduce friction
- Segmented communication cadences preferred over one-size-fits-all outreach

## Landscape Comparators

| Institution | Key Practice | Relevance to SIT |
|---|---|---|
| NUS | Integrated student portal with single sign-on, AI chatbot for enquiries, personalised dashboard | Benchmark for `DIM-04` — Systems and `PILLAR-01` — AI |
| NTU | Omnichannel campaign orchestration, lifecycle-based EDM segmentation | Benchmark for `PILLAR-02` — Omnichannel and `DIM-03` — Channels |
| SMU | CRM-driven alumni engagement, industry partner portal with relationship tracking | Benchmark for `PILLAR-03` — CRM and `OPP-I01` — Partner Intelligence Hub |
| Olin College | Task-based website IA organised around student decisions, not departments | Benchmark for `DIM-01` — Experience and `DIM-02` — Information |

## Macro Trends

| # | Trend | Implication for SIT |
|---|---|---|
| T01 | **Task-based information architecture** — Users organise around decisions ("Can I get in?"), not departments | Website IA should map to user tasks. Affects `DIM-01`, `DIM-02` |
| T02 | **Answer-first discovery** — Users expect instant canonical answers via search and social | Canonical answer management across all channels. Affects `DIM-02`, `DIM-03` |
| T03 | **Privacy-forward engagement** — Users expect visible control over their data | Consent architecture and opt-in defaults. Affects `DIM-05` |
| T04 | **AI-augmented service** — AI chatbots and virtual assistants handling high-frequency queries | Virtual assistant for fees, deadlines, eligibility. Affects `PILLAR-01` |
| T05 | **Lifecycle personalisation** — Communications triggered by lifecycle milestones, not broadcast schedules | Segment- and milestone-based triggers using SIS data. Affects `PILLAR-01`, `PILLAR-03` |
| T06 | **Omnichannel orchestration** — Channels with explicit roles and designed handoffs | Channel role charter with routing standards. Affects `PILLAR-02`, `DIM-03` |
| T07 | **Platform-native content** — Content designed for each platform's native format, not repurposed | TikTok-native Q&A, carousel explainers, one-glance captions. Affects `DIM-03` |
| T08 | **Unified identity layers** — SSO and cross-system data stitching | Single login, deliberate entry architecture. Affects `DIM-04`, `PILLAR-03` |
| T09 | **CRM as engagement backbone** — CRM powering all personalised communications | SIT Connects (Salesforce) as single source of truth. Affects `PILLAR-03` |
