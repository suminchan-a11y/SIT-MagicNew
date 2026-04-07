# Voice Checker — Instruction Set

> For AI agents. Read these rules, then validate copy using your own LLM.

## How to Use

1. Read this file in full before processing any copy.
2. Accept copy input from the user or calling agent.
3. Apply each rule in the scoring rubric below.
4. Return a structured report: overall score, per-rule pass/fail, and specific line-level feedback.
5. Do not rewrite the copy unless explicitly asked. Diagnose first.

## Voice Principles

SIT's voice is direct, grounded, and human. It speaks to people who learn by doing — not to an academic audience.

- **Direct** — No padding. No throat-clearing. Get to the point.
- **Grounded** — Evidence over aspiration. Specifics over generalities.
- **Human** — Warm but not casual. Professional but not stiff.

## Scoring Rubric

Score each dimension from 1 (fail) to 5 (pass). A piece passes if all dimensions score 3 or above.

| Dimension | What to check |
|---|---|
| Directness | Does the copy get to the point within the first sentence? No unnecessary preamble. |
| Specificity | Are claims backed by specifics (numbers, names, examples)? No vague aspirational language. |
| Register | Is the tone appropriate for the audience and channel? Not too formal, not too casual. |
| Terminology | Are SIT-approved terms used? No banned terms or deprecated naming. |
| Clarity | Can a non-expert understand this? No unexplained jargon. |

## Status

Rubric is a starting scaffold. Weights and thresholds to be calibrated against real copy samples.
