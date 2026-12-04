# Software Requirements Specification

## "Go beyond your stack" — Personal Learning-Path Service

**Project:** Proxify "Agentic Engineering" Hackathon 2026 — "Go beyond your stack" challenge
**Document status:** Living document, updated as the build progresses
**Stack:** TypeScript (Node.js), Next.js (App Router)
**Last updated:** 2026-12-04

---

## 1. Purpose

This document specifies the functional and non-functional requirements for
the service built for the "Go beyond your stack" hackathon challenge. It
translates the official challenge brief (see
[`../CHALLENGE_BRIEF.md`](../CHALLENGE_BRIEF.md)) into concrete, verifiable
requirements that guide implementation and can be checked against before
submission.

This is a requirements specification for the **product being built**, not
for the hackathon process itself (see the top-level `docs/` of the hackathon
workspace for process documentation).

## 2. Scope

### 2.1 In scope

A single-tenant, locally-runnable web service that:

1. Captures a developer's current skills and a stated goal (a role, a
   project, or a new stack).
2. Computes which skills are missing to reach that goal, using a fixed skill
   taxonomy graph.
3. Generates an ordered, time-estimated learning path to close that gap.
4. Tracks progress through the path and recomputes it when the underlying
   profile changes.
5. Uses an LLM-backed "agent feature" to make capabilities 1–3 smarter
   (inferring target skills from free text, explaining the path), with
   graceful, visible degradation when the LLM is unavailable or fails.

### 2.2 Out of scope

- Multi-user authentication / accounts (the service is a single-tenant local
  demo; "profiles" are independent records, not authenticated users)
- Horizontal scaling / concurrent-process persistence (a single local Node
  process with file-based storage is sufficient per the hackathon's own
  judging constraints)
- Mobile apps or non-web clients
- Real-time collaboration between multiple people on one profile (explicitly
  out of scope per the challenge's "solo only" rule)
- Billing, payments, or any production operational concerns

## 3. Definitions

| Term | Meaning |
|---|---|
| **Skill** | A node in the skill graph (`skills.json`), e.g. "TypeScript", with an optional parent skill |
| **Skill graph** | The full taxonomy of skills and their parent/child relationships, provided by the hackathon starter kit |
| **User skill** | A skill the user already has, at a level (`none`, `beginner`, `intermediate`, `advanced`) |
| **Goal** | A free-text description of what the user wants to achieve, typed as `role`, `project`, or `stack` |
| **Target skill** | A skill identified (by the user or the agent feature) as required to reach the goal |
| **Gap** | The set of skills required for the goal (and their unmet prerequisites) that the user does not already have |
| **Learning step** | One skill from the gap, as an item on the learning path, with an estimated duration and a status |
| **Learning path** | The ordered sequence of learning steps for a profile |
| **Agent feature** | The part of the system that calls an LLM to infer target skills and to explain/justify the learning path, with a deterministic fallback |
| **Profile** | The persisted combination of a user's skills, goal, target skills, and generated learning path |

## 4. Stakeholders / actors

| Actor | Interest |
|---|---|
| **Participant (end user)** | Wants an accurate, actionable learning path for their stated goal |
| **Hackathon judge** | Needs to verify, within a 3-minute video and a code review, that all 5 core capabilities work, that the code is idiomatic, and that the agent feature behaves correctly including on failure |
| **Developer (also the participant)** | Needs the system to be simple to run locally with no external dependencies required |

## 5. Functional requirements

Each capability below is a **hard requirement**: the official scoring
requires all five to be demonstrably working in the submission video.

### FR-1 — Skill profile

| ID | Requirement |
|---|---|
| FR-1.1 | The system MUST let a user record a display name |
| FR-1.2 | The system MUST let a user record a goal: a type (`role`, `project`, or `stack`) and a free-text description |
| FR-1.3 | The system MUST let a user record zero or more current skills, each referencing a skill-graph node and a level (`beginner`, `intermediate`, `advanced`) |
| FR-1.4 | The system MUST persist the profile and return a stable identifier usable to retrieve it later |
| FR-1.5 | The system MUST allow updating a profile's skills and/or goal after creation |

**Acceptance criteria:** `POST /api/profiles` creates a profile and returns
its id; `GET /api/profiles/:id` returns the same data back; the UI form at
`/` collects name, goal, and known skills and successfully creates a profile.

### FR-2 — Gap analysis

| ID | Requirement |
|---|---|
| FR-2.1 | The system MUST derive a set of target skills from the goal, either by explicit selection or by inference (see FR-5) |
| FR-2.2 | The system MUST compute the gap as every target skill, plus every ancestor (prerequisite) skill in the graph, that the user does not already have at `beginner` level or above |
| FR-2.3 | The system MUST support the user adding or removing skills from their known-skills list, and MUST recompute the gap accordingly |
| FR-2.4 | Gap items MUST be distinguishable as either a direct target or a prerequisite of a target |

**Acceptance criteria:** given a goal that maps to skill X with ancestor
chain root→...→X, and a profile that knows none of that chain, the computed
gap contains the full chain; knowing any ancestor removes it (and only it)
from the gap.

### FR-3 — Learning path

| ID | Requirement |
|---|---|
| FR-3.1 | The system MUST turn the gap into an ordered list of learning steps |
| FR-3.2 | Ordering MUST respect prerequisite structure: a skill's ancestors MUST NOT come after it in the path |
| FR-3.3 | Each step MUST carry an estimated duration |
| FR-3.4 | Each step MUST carry a human-readable rationale for why it is on the path |
| FR-3.5 | The system MUST be able to regenerate the path after the profile changes (see FR-4.3) |

**Acceptance criteria:** for any gap, the generated path's step order is a
valid topological order with respect to the skill graph's parent/child
edges.

### FR-4 — Progress check

| ID | Requirement |
|---|---|
| FR-4.1 | Each learning step MUST have a status: `todo`, `in_progress`, `done`, or `skipped` |
| FR-4.2 | The system MUST let the user change a step's status |
| FR-4.3 | When the profile (skills/goal) changes and the path is regenerated, the status of any step whose skill is still present on the new path MUST be preserved |
| FR-4.4 | The system MUST expose a progress summary: total steps, steps done, percent complete, and the next actionable step |

**Acceptance criteria:** marking a step `done`, then regenerating the path
after adding an unrelated known skill, leaves the first step's status as
`done`; the progress summary's `percentComplete` and `nextStep` update
consistently with the underlying step statuses.

### FR-5 — Agent feature

| ID | Requirement |
|---|---|
| FR-5.1 | The system MUST be able to call an LLM to infer target skill(s) from the free-text goal description |
| FR-5.2 | The system MUST be able to call an LLM to produce a short natural-language explanation of the generated learning path's order |
| FR-5.3 | Every LLM call MUST be bounded: a fixed timeout and a small, fixed number of attempts |
| FR-5.4 | If the LLM is not configured, times out, or returns an unusable response after all attempts, the system MUST fall back to a deterministic method that still produces a usable result (keyword matching for targets; dependency-depth ordering with a generated note for the path explanation) |
| FR-5.5 | The system MUST expose, to the caller/UI, whether a given result came from the live LLM or from the fallback (`agentUsed`/`usedAgent` boolean) |
| FR-5.6 | The system MUST NOT crash or return an error response solely because the LLM call failed |

**Acceptance criteria:** with no `AGENT_API_KEY` configured, creating a
profile and generating a path succeeds, returns `agentUsed: false`, and the
UI visibly labels the result as "fallback"; with a valid key configured and
a reachable endpoint, the same flow returns `agentUsed: true` with an
LLM-authored explanation.

### ER-1 — Extension: fast-track via sibling skills (optional, tie-breaker only)

| ID | Requirement |
|---|---|
| ER-1.1 | When a gap skill has a sibling skill (same parent in the skill graph) that the user already knows at `intermediate` level or above, the system MUST flag the step as fast-tracked and record which sibling enabled it |
| ER-1.2 | A fast-tracked step's estimated duration MUST be reduced relative to the same step without the fast-track (halved, with a sensible floor) |
| ER-1.3 | The UI MUST visibly indicate which steps are fast-tracked and why |

**Acceptance criteria:** given a target skill with a known sibling at
`intermediate`+ level, the generated step for that target has `fastTrack`
set and `estimatedMinutes` less than the non-fast-tracked baseline.

### ER-2 — Extension: 20-minute chunking and catch-up recap (optional, tie-breaker only)

| ID | Requirement |
|---|---|
| ER-2.1 | Each learning step MUST report how many fixed-size (~20 minute) chunks it breaks into |
| ER-2.2 | The system MUST be able to report how many days have passed since the last progress update on a profile's path |
| ER-2.3 | The system MUST suggest a next actionable chunk of bounded size (≤ the chunk unit) based on the current next step |
| ER-2.4 | The system MUST produce a short recap message summarizing progress and the suggested next action, using the same agent-feature retry/fallback behavior as FR-5 |

**Acceptance criteria:** `GET /api/profiles/:id/catchup` returns a
`daysSinceLastProgress` consistent with the path's last status-changing
update, a `nextChunkMinutes` ≤ 20, and a non-empty `note` regardless of
whether the LLM is configured.

## 6. Non-functional requirements

| ID | Requirement | Rationale |
|---|---|---|
| NFR-1 | The core capabilities (FR-1 to FR-5) MUST be implemented in TypeScript (Node.js), the assigned "Close" distance stack | Official rule: core capabilities must be in the assigned stack; extensions may use other tech |
| NFR-2 | The service MUST run locally with `npm install && npm run dev` and no required external services | README must explain local setup for judges; no mandatory paid plan |
| NFR-3 | The service MUST behave correctly in a Unix-like environment (Linux/macOS) | Judging environment is unix-first per hackathon staff; avoid Windows-only APIs |
| NFR-4 | The repository MUST NOT contain secrets (API keys, tokens, `.env` values) in code, commit history, or persisted data | Hard rule: "Never keep a secret" |
| NFR-5 | Git history MUST be preserved as committed — no squash, rebase, or force-push | Required so decision-log ↔ commit links stay valid |
| NFR-6 | Every material design decision MUST be recorded in `.worklog/README.md` with an ID, in the same commit (or an earlier one) as its first implementing code, and tagged on every implementing commit via a `Decision: Dn` trailer | Required submission artifact and scoring input |
| NFR-7 | UI interactions (marking progress, regenerating the path) SHOULD complete in well under a second on local hardware, since they are demoed live in a 3-minute video | Usability for the demo |
| NFR-8 | Code SHOULD be idiomatic TypeScript/Next.js: typed domain model, App Router conventions, no `any` outside justified cases | Explicit scoring criterion: "how idiomatic your code is in the stack you built in" |
| NFR-9 | Request bodies for mutating API routes MUST be validated against an explicit schema (not ad hoc checks), returning a clear error message on failure | Consistency and robustness; avoids silent acceptance of malformed input |
| NFR-10 | The pure domain logic (skill graph, gap analysis, learning-path generation, progress, catch-up) MUST have an automated unit-test suite runnable with a single command | Regression safety net; supports the "idiomatic code" scoring criterion |

## 7. Data model

```
Skill          { id: number, name: string, parent_id: number | null }
UserSkill      { skillId: number, level: "none"|"beginner"|"intermediate"|"advanced" }
Goal           { type: "role"|"project"|"stack", description: string }
Profile        { id, displayName, goal, skills: UserSkill[], targetSkillIds: number[], createdAt, updatedAt }
LearningStep   { id, skillId, title, rationale, estimatedMinutes, order, status,
                 fastTrack?: { viaSkillId, viaSkillName }, chunks: number }
LearningPath   { profileId, steps: LearningStep[], generatedAt, agentUsed: boolean,
                 agentNote: string, lastProgressAt: string }
CatchUpSummary { daysSinceLastProgress, doneSteps, totalSteps, percentComplete,
                 nextStep, nextChunkMinutes, note, usedAgent }
ProfileRecord  { profile: Profile, path: LearningPath }
```

See `lib/types.ts` for the authoritative TypeScript definitions.

## 8. External interfaces

| Method & path | Purpose | Maps to |
|---|---|---|
| `GET /api/skills` | Return the full skill graph | Supports FR-1, FR-2 |
| `POST /api/profiles` | Create a profile; triggers target-skill inference and initial path generation | FR-1, FR-2, FR-3, FR-5 |
| `GET /api/profiles/:id` | Fetch a profile, its path, and its progress summary | FR-1, FR-3, FR-4 |
| `POST /api/profiles/:id/progress` | Update one step's status | FR-4 |
| `POST /api/profiles/:id/regenerate` | Update skills/goal and recompute the path, preserving progress | FR-2, FR-3, FR-4 |
| `GET /api/profiles/:id/catchup` | Extension: catch-up summary and recap | ER-2 |

UI routes: `/` (profile creation form, FR-1), `/dashboard/[id]` (gap
analysis, learning path, progress, agent-feature panel, catch-up panel —
FR-2 to FR-5, ER-1, ER-2).

## 9. Constraints

- Solo development only (no team members, no pair programming with another person's agent session)
- Must use a coding agent during development; agent configuration and session logs are part of the submission
- No implementation code predates the hackathon kick-off (2026-12-04 09:00 CET)
- Submission deadline: 2026-12-09 09:00 CET

## 10. Deliverables traceability

| Submission checklist item | Where it's satisfied |
|---|---|
| Public repository | `https://github.com/QuietWorkflow/go-beyond-your-stack` |
| README naming the stack + local run instructions | `README.md` |
| Stack built in (form field) | TypeScript (Node.js) |
| Demo video (≤ 3 min) | To be recorded, must show FR-1 through FR-5 live |
| Decision log (< 200 lines) | `.worklog/README.md` |
| Agent files + session logs | `AGENTS.md`, this `docs/REQUIREMENTS.md`, agent session logs collected separately before submission |
| Git history preserved | No squash/rebase/force-push used; verified via `git log` |

## 11. Open items / risks

- The agent feature's live (non-fallback) path has been implemented but not demonstrated end-to-end against a real LLM endpoint yet; doing so before recording the demo video is recommended to show both branches of FR-5.4/FR-5.5.
- Current automated coverage is unit-level only (domain logic in `lib/`); no API-route-level integration tests yet (NFR-10, D6).
- Only two extensions are implemented (ER-1, ER-2); a third ("an agent that argues about the order of the steps") was considered but deferred — see D5 in the decision log.
