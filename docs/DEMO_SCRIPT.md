# Demo Video Script (≤ 3 minutes, screen recording only)

This script maps every required scoring moment to a precise on-screen action
so the 3-minute video leaves no doubt that all 5 core capabilities (plus
extensions) work. Screen recording only — no webcam required, voiceover or
on-screen captions are fine.

## Pre-recording checklist

- [ ] `git pull` / confirm you're on the latest commit
- [ ] `rm data/store.json` (or delete it on Windows) for a clean demo state
- [ ] `npm install && npm run build && npm test` all green right before recording (optional to show a clip of this, see 02:40 below)
- [ ] Decide: fallback-only demo (simplest, always works) vs. also showing the live LLM path (requires a valid `AGENT_API_KEY` in `.env.local` — see README "Enabling the live agent feature"). Script below defaults to fallback-only; the optional live-mode insert is marked **[OPTIONAL]**
- [ ] Close unrelated browser tabs/notifications; use a clean browser window at a readable zoom level
- [ ] Have a goal + known-skill combo ready that demonstrates the fast-track extension, e.g.:
      - Goal: *"Become productive building APIs in TypeScript with Node.js"*
      - Known skill: **Node.js — advanced** (siblings with TypeScript under JavaScript → triggers fast-track)

## Timeline

### 00:00 – 00:15 — Intro
**Say:** "This is 'Go beyond your stack' for the Proxify Agentic Engineering
hackathon — a personal learning-path service, built in TypeScript with
Next.js, my assigned 'Close' distance stack."

**Show:** The repo's README or the running app's home page title.

### 00:15 – 00:40 — Capability 1: Skill profile
**Say:** "I tell it my name, my goal, and what I already know."

**Do:**
1. On `/`, type a name.
2. Pick goal type "A new stack", type: *"Become productive building APIs in TypeScript with Node.js"*.
3. Search "Node.js" in the skills box, add it, set level to **advanced**.
4. Click **Generate my learning path**.

### 00:40 – 01:10 — Capabilities 2 & 3: Gap analysis + Learning path, plus the fast-track extension
**Say:** "It computed the gap against the skill graph, ordered it by
prerequisite, and because I already know Node.js — a sibling of TypeScript —
it fast-tracked that step and cut its time estimate in half."

**Show:** The dashboard's "Learning path" list:
- Point at the **⚡ Fast-track via Node.js** badge on the TypeScript step
- Point at the `~90 min · 5 × 20-min chunks` vs. a non-fast-tracked step's `~180 min · 9 × 20-min chunks`

### 01:10 – 01:35 — Capability 4: Progress check, including path regeneration
**Say:** "I can mark steps as I go, and if my profile changes — say I
already know another skill — the path recomputes but keeps my progress."

**Do:**
1. Click a step's status button once or twice (To do → In progress → Done); point at the progress bar and "Next up" updating.
2. Scroll to "Already know one of these?", search and add a skill, show the path shrinking while the earlier "Done" step stays done.

### 01:35 – 02:05 — Capability 5: Agent feature, including LLM-failure handling
**Say:** "The agent feature infers target skills and explains the path
using an LLM. The scoring specifically checks what happens when that call
fails — so here, no key is configured, and the service falls back to a
deterministic heuristic instead of breaking, and says so right in the UI."

**Show:** The "Agent feature: fallback (LLM unavailable)" badge and its note text.

**[OPTIONAL, +15-20s if time allows]** Reload with `AGENT_API_KEY` configured
to show the "Agent feature: live" badge with an LLM-authored note, to prove
both branches work — then explain you're reverting to the always-available
fallback path for the rest of the demo.

### 02:05 – 02:30 — Extension: Catch-up (20 minutes before standup / missed a day)
**Say:** "The catch-up panel covers the brief's own idea of a path that
still works if you missed a day: it shows how long it's been, what's done,
and suggests a single ~20-minute chunk to do right now."

**Show:** The blue "Catch-up" panel at the top of the dashboard.

### 02:30 – 02:50 — Code quality signal (idiomatic code, tests)
**Say:** "The code is typed end to end, request bodies are validated with
zod, and the domain logic has an automated Vitest suite."

**Show (fast cut, ~10-15s):** A terminal running `npm test` with all green,
or a quick scroll through `lib/gapAnalysis.ts` / `lib/types.ts`.

### 02:50 – 03:00 — Close
**Say:** "Full decision log with commit-linked IDs is in `.worklog/README.md`,
requirements spec in `docs/REQUIREMENTS.md`, repo link is in the
description. Thanks!"

## What NOT to do on camera

- Don't show any `.env.local` contents with a real key visible (blur it or don't open the file)
- Don't show client-proprietary code or sensitive data (not applicable here, but double-check `data/store.json` isn't full of real personal data before recording)
- Don't exceed 3 minutes — screen-record with a visible timer and cut tight

## After recording

- [ ] Upload to YouTube/Vimeo/Loom (unlisted is fine, must be reachable by the link you submit)
- [ ] Re-watch once end to end to confirm all 5 core capabilities are visibly demonstrated (this is the entry requirement for scoring)
- [ ] Paste the video link into the submission form at https://hackathons.proxify.io/submission?hackathon=agentic-engineering-with-proxify
