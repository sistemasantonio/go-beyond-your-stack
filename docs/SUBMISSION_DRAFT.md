# Submission Form Draft

Suggested text for the fields on
https://hackathons.proxify.io/submission?hackathon=agentic-engineering-with-proxify
Review and adjust before submitting — these are drafts, not final copy.

---

## Project name

```
Go Beyond Your Stack — Agentic Learning Paths
```

## Short summary

*(aim for ~1-2 sentences, this is likely shown in listings)*

```
A personal learning-path service that turns a developer's current skills and
a stated goal into an ordered, time-estimated path — with an LLM-backed
agent that infers target skills, explains the order, fast-tracks what you
already half-know, and recaps where you left off after a missed day.
```

## Full description

```
Go Beyond Your Stack takes a developer's current skills, experience levels,
and a goal (a role, a project, or a new stack) and returns a personal
learning path they can work through step by step — built with coding agents,
in TypeScript (Node.js/Next.js), my assigned "Close" distance stack.

The five required capabilities:
- Skill profile: record current skills (with levels) and the goal.
- Gap analysis: walk the official skill graph to find every missing skill
  and its unmet prerequisites.
- Learning path: order the gap by dependency depth, with a time estimate and
  rationale per step.
- Progress check: mark steps done/in progress; changing the profile
  recomputes the path while preserving progress on steps that are still
  relevant.
- Agent feature: an LLM infers target skills from the free-text goal and
  explains the path's order — with a bounded retry and a deterministic,
  clearly-labeled fallback (keyword matching / dependency-depth ordering)
  whenever the LLM is unavailable or fails, since that failure path is
  explicitly part of how this is scored.

Two extensions, both directly suggested by the challenge brief:
- Fast-track: a gap skill whose sibling (e.g. Node.js next to TypeScript)
  you already know at intermediate+ level gets flagged and its time
  estimate halved — "tells you what to skip, because you already know it
  from another language."
- Catch-up: every step reports how many ~20-minute chunks it breaks into,
  and a dedicated panel reports days since your last update, the next
  actionable step, and a short recap — "fits into the 20 minutes before
  standup, still works after a day you missed."

Engineering notes: request bodies are validated with zod; the domain logic
(skill graph, gap analysis, learning-path generation, catch-up) has a
21-test Vitest suite; agent calls are deduplicated with a small in-process
cache and request strict JSON output where structured data is expected; CI
runs lint/test/build on every push. Full decision log with commit-linked
IDs in .worklog/README.md, formal requirements spec in docs/REQUIREMENTS.md.
```

## Repository link

```
https://github.com/QuietWorkflow/go-beyond-your-stack
```

## Stack built in

```
TypeScript (Node.js)
```

## Demo video

```
<paste your video URL here after recording — see docs/DEMO_SCRIPT.md>
```

---

## Before you paste this in

- [ ] Re-read the full description once against the actual code — remove or rephrase anything that's aspirational rather than true
- [ ] Confirm the repository link resolves and the repo is public
- [ ] Confirm `main`/`master` branch is the one you want graded (no uncommitted work)
- [ ] Record the demo video (see `docs/DEMO_SCRIPT.md`) and paste its link last
