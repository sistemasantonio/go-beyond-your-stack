# Go beyond your stack

A personal learning-path service: tell it what you already know and what
you're aiming for (a role, a project, or a new stack), and it generates an
ordered, step-by-step path to close the gap — built for the Proxify
"Agentic Engineering" hackathon, "Go beyond your stack" challenge.

**Stack built in:** TypeScript (Node.js), using Next.js (App Router) for both
the API routes and the UI.

## The five core capabilities

| Capability | Where it lives |
|---|---|
| Skill profile | `app/page.tsx` (form) + `POST /api/profiles` |
| Gap analysis | `lib/gapAnalysis.ts`, driven by `skills.json` |
| Learning path | `lib/learningPath.ts` |
| Progress check | `app/dashboard/[id]/page.tsx` + `POST /api/profiles/:id/progress` |
| Agent feature | `lib/agent.ts` — infers target skills from your goal and explains the step order, with a deterministic fallback if the LLM call fails |

## Running it locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000, fill in your name, your goal, and any skills you
already have, then submit. You'll land on a dashboard showing the gap
analysis, the generated learning path, and progress controls.

Data is persisted to `data/store.json` (git-ignored) — delete it to reset the
demo to a clean state.

### Enabling the live agent feature (optional)

By default there's no LLM configured, so the agent feature runs its
deterministic fallback (keyword matching for target skills, dependency-depth
ordering for the path) and says so in the UI. To see the live LLM path:

```bash
cp .env.example .env.local
# then set AGENT_API_KEY to an OpenAI-compatible API key
npm run dev
```

The fallback path is intentional: the challenge is scored partly on how the
agent feature behaves when an LLM call fails, so failure is a first-class,
demoable code path here, not an afterthought.

## Project layout

```
app/
  page.tsx                     Skill profile form (capability 1)
  dashboard/[id]/page.tsx      Gap analysis, learning path, progress, agent panel
  api/
    skills/route.ts            GET  the skill graph (skills.json)
    profiles/route.ts          POST create a profile + generate its path
    profiles/[id]/route.ts     GET  a profile, its path and progress summary
    profiles/[id]/progress/    POST update a step's status
    profiles/[id]/regenerate/  POST update skills/goal and regenerate the path
lib/
  types.ts         Domain types
  skills.ts        Skill graph helpers (ancestors, depth, search)
  gapAnalysis.ts   Target skills -> missing-skill list (capability 2)
  learningPath.ts  Gap -> ordered, estimated steps (capability 3) + progress (4)
  agent.ts         LLM calls with retry + fallback (capability 5)
  profile.ts       Profile creation/update orchestration
  store.ts         JSON-file persistence
skills.json        Skill graph (from the starter kit)
STACK_TIERS.md     Stack distance table (from the starter kit)
CHALLENGE_BRIEF.md Full challenge brief (from the starter kit)
.worklog/README.md Decision log — see .worklog/README.md for the entries
```

## Decision log

See [`.worklog/README.md`](./.worklog/README.md) for the full decision log
(`D1`, `D2`, ... tagged in commit trailers).

## Requirements specification

See [`docs/REQUIREMENTS.md`](./docs/REQUIREMENTS.md) for the formal
functional and non-functional requirements (FR-1 to FR-5, one per core
capability), data model, API surface, and deliverables traceability matrix.
