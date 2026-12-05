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

## Extensions

Don't add points on their own, but break ties between shortlisted entries —
and both are explicitly suggested by the challenge brief:

| Extension | What it does | Where |
|---|---|---|
| **Fast-track** | "Tells you what to skip, because you already know it from another language." If a gap skill has a sibling in the skill graph (e.g. Node.js next to TypeScript, both children of JavaScript) that you already know at intermediate level or above, that step is flagged and its time estimate is halved. | `lib/skills.ts` (`siblingsOf`, `fastTrackVia`), `lib/gapAnalysis.ts`, shown as a ⚡ badge in the dashboard |
| **Catch-up** | "A path that fits into the 20 minutes before standup and still works after a day you missed." Every step reports how many ~20-minute chunks it breaks into; a dedicated endpoint reports days since your last update, the next actionable step, and an agent-authored (or fallback) recap. | `lib/learningPath.ts` (`buildCatchUpSummary`), `lib/agent.ts` (`generateCatchUpNote`), `GET /api/profiles/:id/catchup`, the "Catch-up" panel in the dashboard |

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

> **Deploying to a serverless host (e.g. Vercel)?** The deployed bundle's
> filesystem is read-only except for `os.tmpdir()`, and different requests
> can land on different instances that don't share that tmp directory — so
> file-based storage alone can make a freshly-created profile 404 on the very
> next request. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
> (see `.env.example`) to switch to Upstash Redis instead, which is durable
> across instances; without them the app still runs (falling back to tmp
> storage) but isn't reliable for a live demo. Prefer a **single-region**
> Upstash database over a multi-region/"Global" one — the latter's
> cross-region replication lag can still make a profile briefly
> unreadable right after creation (the client retries a few times for this,
> but a single-region database avoids the lag entirely). See decisions
> D9/D10/D11 in `.worklog/README.md`.

### Running the tests

```bash
npm test
```

Runs the Vitest unit suite covering the skill graph, gap analysis (including
the fast-track extension), and learning-path generation (time estimates,
chunking, progress preservation, and the catch-up summary). The agent-feature
LLM calls are exercised through their real fallback path rather than mocked,
since with no `AGENT_API_KEY` set they fail fast and deterministically.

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
  dashboard/[id]/page.tsx      Server wrapper; DashboardClient.tsx has the UI
  api/
    skills/route.ts            GET  the skill graph (skills.json)
    profiles/route.ts          POST create a profile + generate its path
    profiles/[id]/route.ts     GET  a profile, its path and progress summary
    profiles/[id]/progress/    POST update a step's status
    profiles/[id]/regenerate/  POST update skills/goal and regenerate the path
    profiles/[id]/catchup/     GET  extension: catch-up summary + recap
lib/
  types.ts           Domain types
  skills.ts          Skill graph helpers (ancestors, depth, siblings, fast-track)
  gapAnalysis.ts     Target skills -> missing-skill list (capability 2)
  learningPath.ts    Gap -> ordered, estimated, chunked steps (capability 3) + progress (4) + catch-up
  agent.ts           LLM calls with retry + fallback (capability 5)
  profile.ts         Profile creation/update orchestration
  store.ts           Storage dispatch: JSON file locally, Upstash Redis when configured
  upstash.ts         Minimal Upstash Redis REST client (used by store.ts)
  validation.ts      zod request schemas for the API routes
  *.test.ts          Vitest unit tests for the files above
skills.json          Skill graph (from the starter kit)
STACK_TIERS.md       Stack distance table (from the starter kit)
CHALLENGE_BRIEF.md   Full challenge brief (from the starter kit)
.worklog/README.md   Decision log — see .worklog/README.md for the entries
docs/REQUIREMENTS.md Formal requirements specification
```

## Decision log

See [`.worklog/README.md`](./.worklog/README.md) for the full decision log
(`D1`, `D2`, ... tagged in commit trailers).

## Requirements specification

See [`docs/REQUIREMENTS.md`](./docs/REQUIREMENTS.md) for the formal
functional and non-functional requirements (FR-1 to FR-5, ER-1/ER-2 for the
extensions), data model, API surface, and deliverables traceability matrix.

## Demo video script

See [`docs/DEMO_SCRIPT.md`](./docs/DEMO_SCRIPT.md) for the timed, ≤3-minute
recording script covering every scored capability and extension.

## Submission form draft

See [`docs/SUBMISSION_DRAFT.md`](./docs/SUBMISSION_DRAFT.md) for suggested
copy for each field of the hackathon submission form.

## Manus demo-recording prompt

See [`docs/MANUS_DEMO_PROMPT.md`](./docs/MANUS_DEMO_PROMPT.md) for a
copy-paste prompt that drives a browser-operating agent (e.g. Manus)
through the full demo flow with second-by-second timing, a dry run, and
error handling — useful if you'd rather narrate live than click through the
app yourself while recording.
