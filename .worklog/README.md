# Work log

Record the decisions that shaped your solution, and why you made them. Pick real choices you had to weigh, not every small step. Judges and reviewers read this alongside your code, demo and agent files.

Keep it short: a few lines per field is enough. Don't put your name or other personal details in this file.

## Linking decisions to your git history

Every decision must be traceable in your commits. Follow these three rules:

1. **Give each decision an ID**: `D1`, `D2`, `D3`, and so on, in the order you make them.
2. **Log it when you make it.** Add the entry to this file in the same commit as the first code that carries the decision out, or in an earlier commit. Don't write the log at the end.
3. **Tag every commit that carries the decision out** with a trailer on the last line of the commit message:

   ```
   Add retry wrapper for outbound HTTP calls

   Decision: D4
   ```

   A commit that carries out more than one decision gets one trailer line per decision.

Don't squash, rebase or force-push your history, because that removes the link between this log and your code.

Check your links before you submit:

```
git log --grep="Decision: D4" --oneline
git log --oneline -- .worklog/README.md
```

The first command should list the commits for that decision. The second should show this file growing over the five days, not appearing in one commit at the end.

## About your build

| | |
|---|---|
| Stack you built in | TypeScript (Node.js) — Next.js 16 (App Router) |
| Interface (API, CLI, UI, other) | UI (web) backed by Next.js API routes |
| Coding agent(s) and model(s) | GitHub Copilot (in VS Code) |
| LLM used in the agent feature | Configurable OpenAI-compatible chat completions API (none configured by default; see `.env.example`) |
| Extensions built, if any | Fast-track via sibling skills (D5); 20-minute chunking + catch-up recap (D5) |

## Decisions

### D1. Framework and run mode: Next.js (TypeScript) with Cache Components disabled

- **When:** day 1
- **Area:** architecture
- **Context:** needed one stack covering both the UI and the five core-capability endpoints, inside the assigned "Close" distance (TypeScript (Node.js) or Python). Scaffolding also hit Next.js 16's new "Cache Components" feature, which failed the production build because every route here serves per-user dynamic data.
- **Options considered:** (a) a plain Express API plus a separate static frontend; (b) Next.js App Router with API routes and pages in one app, Cache Components left on; (c) Next.js App Router with Cache Components disabled.
- **Choice:** (c) — Next.js App Router, Cache Components off.
- **Why:** one app, one `npm run dev`, idiomatic TypeScript/Node.js routing for both the UI and the five endpoints. Cache Components assumes a static/dynamic split that doesn't apply here — every page needs a specific profile's live data — so leaving it on only produced prerender build failures for no benefit.
- **Agent's role:** asked the agent to scaffold with `create-next-app`, then diagnose and fix the two build failures it produced (a blocking `useParams()` call, and the Cache Components prerender error) instead of hand-rolling a bundler setup.
- **Commits:** `72e5b4b`
- **Looking back:** same choice. With more time I'd revisit Cache Components once the app has genuinely static routes (e.g. a public landing page).

### D2. Persistence: a JSON file instead of a real database

- **When:** day 1
- **Area:** data
- **Context:** the service needs to persist profiles, gap-analysis inputs and learning-path progress across requests, but the demo runs as a single local process with no deployment target.
- **Options considered:** (a) SQLite via `better-sqlite3`; (b) an external DB (Postgres); (c) a single JSON file with an in-process write queue.
- **Choice:** (c).
- **Why:** zero setup for whoever runs `npm install && npm run dev`, which matters for a 3-minute demo video and a judge who just cloned the repo. The write queue avoids lost updates from concurrent requests without adding a dependency. Trade-off: doesn't scale past a single process, which is fine for this challenge's scope.
- **Agent's role:** asked the agent to implement the read-modify-write queue and to make sure `data/store.json` is git-ignored so no user data ends up in the repo.
- **Commits:** `7cf272b`
- **Looking back:** same choice for a 5-day solo build; I'd move to SQLite first if this became a real multi-user product.

### D3. Agent feature: bounded retry + deterministic fallback, not a hard LLM dependency

- **When:** day 2
- **Area:** agent setup
- **Context:** the agent feature infers target skills from the free-text goal and explains the generated step order. Scoring explicitly covers "how well your agent feature works, including when an LLM call fails," so the feature has to degrade predictably rather than crash or misbehave silently when no key is configured or the call errors.
- **Options considered:** (a) require an API key and fail the request if it's missing; (b) call the LLM and swallow errors, returning an empty result; (c) call the LLM with a short timeout and one retry, then fall back to a deterministic heuristic (keyword matching for targets, dependency-depth ordering for the path) and report which path ran.
- **Choice:** (c).
- **Why:** (a) makes the whole service unusable without a paid key, which the rules explicitly don't require. (b) hides exactly the failure behaviour that's being scored. (c) keeps the service usable end-to-end either way and makes the agent's status (`agentUsed: true/false`) a visible, demoable part of the UI instead of an implementation detail.
- **Agent's role:** asked the agent to implement `lib/agent.ts` with an `AbortController` timeout and linear backoff between attempts, and to make sure every caller (`inferTargetSkills`, `annotateLearningPath`) always returns a usable value instead of throwing.
- **Commits:** `45c5f99`
- **Looking back:** same choice. With more time I'd add a small on-disk cache of successful LLM responses to cut cost/latency on repeated goals.

### D4. Path regeneration preserves progress by skill id instead of starting over

- **When:** day 2
- **Area:** architecture
- **Context:** the progress-check capability must say "what happens if the path changes" — e.g. the user adds a skill they already know, or edits their goal, after marking some steps done.
- **Options considered:** (a) wipe progress and regenerate the path from scratch on every profile update; (b) keep a separate progress table keyed by path position; (c) regenerate the gap/path from the updated profile, then copy each step's status over by matching `skillId` against the previous path.
- **Choice:** (c).
- **Why:** skill id is stable across regenerations (the skill graph doesn't change at runtime), so it's a simpler join key than step order, which shifts whenever the gap list shrinks or grows. (a) would punish users for updating their profile, which contradicts the capability's own spec.
- **Agent's role:** asked the agent to thread `previousSteps` through `generateLearningPath`, then verified manually (add a known skill via the API, confirm the matching step disappears and earlier "done" steps stay done).
- **Commits:** `45c5f99`
- **Looking back:** same choice; would add an automated test for this once there's a test runner in the project.

### D5. Extensions: fast-track via sibling skills + 20-minute catch-up chunks

- **When:** day 2
- **Area:** interface, data
- **Context:** the brief itself suggests two extension ideas: "a tool that tells you what to skip, because you already know it from another language," and "a path that fits into the 20 minutes before standup and still works after a day you missed." Extensions don't add points directly but break ties between shortlisted entries, and they make for a much stronger demo video.
- **Options considered:** (a) skip extensions and spend the remaining days polishing only the 5 core capabilities; (b) build a broad set of small, loosely related extensions; (c) build exactly the two extensions explicitly hinted at in the brief, each small and reusing existing infrastructure.
- **Choice:** (c).
- **Why:** directly matches the challenge's own suggested starting points, keeps scope bounded for a solo 5-day build, and both extensions reuse infrastructure that already exists (the skill graph for fast-track, the agent-feature retry/fallback pattern for the catch-up note) instead of introducing new subsystems.
- **Agent's role:** asked the agent to add `siblingsOf`/`fastTrackVia` to the skill graph helpers, thread a `fastTrack` field through gap analysis and the learning path (halving the time estimate when a sibling skill is known), add a `chunks` field based on a fixed 20-minute unit, and implement `buildCatchUpSummary` plus a new `generateCatchUpNote` agent call (same bounded-retry/fallback shape as the existing ones) behind a `GET /api/profiles/:id/catchup` endpoint and a dashboard panel.
- **Commits:** `a954621`
- **Looking back:** same choice; with more time I'd add a third extension around "an agent that argues with you about the order of the steps" (an interactive chat to contest the order).

### D6. Input validation with zod, and a unit test suite with Vitest

- **When:** day 2
- **Area:** tooling, testing
- **Context:** API routes had hand-rolled `if (!x) return 400` checks that were inconsistent and easy to get subtly wrong — as already happened once with `.env.example` being accidentally git-ignored by a too-broad pattern. The core domain logic (gap analysis, fast-track, learning-path generation, catch-up) also had no automated regression safety net beyond manual testing.
- **Options considered:** for validation — (a) keep manual checks, or (b) adopt zod schemas with a shared error-formatting helper. For testing — (a) stay manual-only, (b) Jest, or (c) Vitest.
- **Choice:** zod for validation; Vitest for testing.
- **Why:** zod schemas are declarative, centralize the shape of each request body in one file (`lib/validation.ts`), and produce consistent error messages — closer to idiomatic current TypeScript API design than ad hoc checks, which is explicitly part of how the code is scored. Vitest was chosen over Jest because it needs close to zero configuration on a Next.js/TypeScript project and runs fast enough to execute on every save.
- **Agent's role:** asked the agent to write the zod schemas, wire them into all three mutating API routes, and write a focused unit-test suite for the pure domain logic (skill graph helpers, gap analysis including the new fast-track math, learning-path generation, progress summary, and catch-up) — deliberately not mocking the agent-feature LLM calls, since they already fail fast and deterministically to their fallback when no API key is configured.
- **Commits:** `1cc111e`
- **Looking back:** same choice; would add a couple of API-route-level integration tests next if there were more days left.

### D7. Agent feature efficiency: response caching + strict JSON mode

- **When:** day 2
- **Area:** agent setup, tooling
- **Context:** `inferTargetSkills` parsed the LLM's reply with a regex looking for a JSON array, which is fragile if the model adds any surrounding prose. Separately, re-rendering the dashboard or regenerating a path with an unchanged goal/step set re-issued the exact same LLM calls, paying latency and cost for an answer that would be identical.
- **Options considered:** for parsing — (a) keep the regex-based array extraction, or (b) request the provider's strict JSON response mode (`response_format: json_object`) and parse a fixed `{ "skillIds": [...] }` shape directly. For redundant calls — (a) do nothing, (b) add a persisted on-disk cache, or (c) add a small in-process cache keyed by a hash of the exact prompt.
- **Choice:** (b) JSON mode for `inferTargetSkills`; (c) in-process cache for all three agent calls.
- **Why:** JSON mode removes a whole class of "the model added a sentence before the array" parse failures without changing the retry/fallback contract. An in-process cache (`lib/agentCache.ts`, SHA-256 of the prompt as the key, 10-minute TTL, capped at 50 entries) is enough to make the demo "super efficient" — no network round-trip for a prompt already answered in this run — without the complexity or staleness risk of persisting it to disk across restarts, which isn't needed for a local single-process hackathon demo.
- **Agent's role:** asked the agent to add the cache module with its own unit tests (including a fake-timers test for TTL expiry), thread a `jsonObject` option through `callChatCompletion`, and switch `inferTargetSkills`'s prompt + parsing to the new `{"skillIds": [...]}` shape.
- **Commits:** `9a728f6`
- **Looking back:** same choice; if this ran as a long-lived multi-process service I'd move the cache to something shared (e.g. Redis) instead of per-process memory.

### D8. Pin `@types/node` to a version that satisfies every peer requirement

- **When:** day 2
- **Area:** tooling
- **Context:** Vercel's deploy build ran `npm install` (a full dependency resolution, not `npm ci` against the committed lockfile) and failed with `ERESOLVE`: `vitest@5.1.2` peer-requires `@types/node@"^22.0.0 || >=24.0.0"`, which the root project's `"@types/node": "^20"` can never satisfy. Locally this had been masked by installing with `--legacy-peer-deps`, which Vercel's default install step doesn't use.
- **Options considered:** (a) keep `--legacy-peer-deps` only as a local habit and add an `installCommand` override in Vercel's project settings to match; (b) add a `.npmrc` with `legacy-peer-deps=true` so every environment silently ignores the conflict; (c) bump `@types/node` to a version that genuinely satisfies both `vitest`'s and `vite`'s peer ranges, removing the conflict instead of suppressing it.
- **Choice:** (c) — `@types/node: ^22.12.0`.
- **Why:** (a) and (b) both hide a real incompatibility rather than fix it, and (b) would also silently paper over any future, more serious peer conflict. `@types/node` only affects compile-time typings, not the Node runtime actually executing the app, so bumping it has no behavioral cost — it just needed to stop lying about what the toolchain actually requires.
- **Agent's role:** asked the agent to reproduce the exact Vercel failure locally with a clean `npm install` (no legacy flag), identify the conflicting range from the error output, bump the version, and re-verify lint/test/build all still pass before committing the regenerated lockfile.
- **Commits:** `8f9bd63`
- **Looking back:** same choice; would consider enabling Vercel's "Ignored Build Step"/cache diagnostics earlier next time to catch environment-specific install differences sooner.

### D9. Storage path on serverless hosts: fall back to `os.tmpdir()`

- **When:** day 2
- **Area:** data, tooling
- **Context:** after deploying the Vercel preview, creating a profile returned HTTP 500. Serverless hosts like Vercel ship a read-only filesystem for the deployed bundle — only `os.tmpdir()` is writable — so `lib/store.ts` writing to `process.cwd()/data` failed outright in production, even though it works perfectly for the required local run (`npm run dev`).
- **Options considered:** (a) leave it as-is, since the official judging path is the local run via the README, not a deployed URL; (b) point storage at `os.tmpdir()` whenever `process.env.VERCEL` is set, keeping the local `data/` folder otherwise; (c) replace the JSON-file store with a managed database (e.g. Vercel KV/Postgres) to get real persistence on serverless too.
- **Choice:** (b).
- **Why:** (a) would leave a public link visibly broken, which reflects badly even though it's not a scoring requirement. (c) is the "correct" production answer but adds an external service, credentials, and setup time for a hackathon demo whose source of truth is the local run anyway — disproportionate for the problem. (b) is a two-line change that fixes the 500 with no new dependency; the trade-off (tmp storage on serverless hosts is ephemeral and may reset between cold starts) is acceptable and is called out in the README rather than hidden.
- **Agent's role:** asked the agent to diagnose the 500 from the Vercel build/runtime context (read-only FS is a well-known constraint of that platform), implement the conditional path, and re-verify the full local test/build suite still passes before redeploying.
- **Commits:** `a08f67c`
- **Looking back:** this removed the 500, but a rehearsal run surfaced the real trade-off I'd accepted too lightly: consecutive requests can land on *different* instances with *independent* tmp directories, not just reset between cold starts, so a profile created by one request could 404 on the very next one. Superseded by D10 below.

### D10. Durable storage on serverless: Upstash Redis behind the same store API

- **When:** day 2
- **Area:** data
- **Context:** rehearsing the demo on the deployed Vercel URL, creating a profile and immediately opening its dashboard sometimes returned "Profile not found." Root cause: two different serverless instances, each with its own isolated `os.tmpdir()`, handled the two requests — D9's tmp fallback avoided a hard crash but didn't actually make data visible across instances, which is required for the demo to be reliably recordable on the public link.
- **Options considered:** (a) accept the flakiness and record the demo against `npm run dev` only, since that's the officially judged path anyway; (b) add a managed database (Postgres, etc.); (c) add Upstash Redis via its REST API, since it needs no persistent connection (a plain HTTPS POST per command) and has a free tier sized for a demo.
- **Choice:** (c), implemented as a second backend behind the exact same `getProfileRecord`/`listProfiles`/`saveProfileRecord` functions, selected automatically when `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are set; the JSON-file backend (D2/D9) remains the default otherwise, so local dev and CI are unaffected.
- **Why:** (a) is the safe minimum but leaves a public link that can embarrass on camera for no good reason once a cheap fix exists. (b) is heavier than this problem needs: a relational schema isn't doing any work here, it's a single key-value lookup per profile. (c)'s REST-only design matches the serverless execution model exactly (no connection pooling problem), and keeping it behind the same four function signatures meant zero changes to any API route or UI code.
- **Agent's role:** asked the agent to write a minimal Upstash REST client (`lib/upstash.ts`), refactor `lib/store.ts` into two backends behind one public API, add unit tests mocking `fetch` for the Redis path (success, non-OK status, Upstash-reported error, and the unconfigured case), and re-verify local JSON-file behavior is unchanged with a manual smoke test.
- **Commits:** `517aea7`
- **Looking back:** same choice; if this needed real multi-user scale I'd reach for a proper document/relational store instead of treating Redis as the system of record.

### D11. Bounded retry on the dashboard's initial read for eventual consistency

- **When:** day 2
- **Area:** interface, data
- **Context:** after connecting Upstash (D10), rehearsing the demo still intermittently showed "Profile not found" right after submitting the profile form — but a direct API check a few seconds later, or from a fresh process, always found it. Comparing `X-Vercel-Id` response headers across repeated requests confirmed different requests land on different serverless instances; the gap pointed to brief replication lag on the storage side rather than the storage choice itself being wrong (likely a multi-region Redis database, where a write in one region isn't instantly visible to a read served from another).
- **Options considered:** (a) tell the user to reconfigure Upstash as a single-region database and hope that alone is enough; (b) add a bounded retry-with-backoff on the client's first read of a profile (and its catch-up summary), independent of what's ultimately causing the lag; (c) both.
- **Choice:** (c), with (b) implemented regardless since a database configuration can't be verified or enforced from the application code, and a brief "still loading" state is a reasonable, honest way to absorb a few hundred milliseconds of backend lag instead of surfacing it as a hard error.
- **Why:** the app has no way to guarantee what Upstash database topology is connected on the other end of two environment variables, so defending against read-after-write lag at the call site is the only control actually available here. A short retry (several attempts, increasing backoff, capped around 6 seconds total) is invisible when the backend is already consistent and only engages on the specific case that was failing.
- **Agent's role:** asked the agent to diagnose the race using repeated requests with explicit header inspection (confirming different instances/regions handled consecutive calls), extract a shared `fetchWithRetry` helper used by both the profile load and the catch-up load, and re-run the full local test/lint/build suite before redeploying.
- **Commits:** `6439dbc`
- **Looking back:** the retry turned out to be worth keeping regardless, but the diagnosis was half-wrong: D12 found Upstash was never actually active in production, so what looked like "replication lag" was really D9's per-instance tmp storage all along. Keeping this retry anyway is still good practice against genuine eventual-consistency lag once Upstash was properly connected.

### D12. Accept Vercel's `KV_REST_API_*` naming, not just Upstash's own

- **When:** day 2
- **Area:** data, tooling
- **Context:** D11's retry didn't fully fix the flakiness, which prompted adding a throwaway `/api/health` endpoint exposing `upstashConfigured`. It reported `false` in production even after the user connected a database through Vercel's "Storage" tab. The reason: connecting a database that way provisions it under Vercel's legacy **KV** product naming (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, ...), not the `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` names used when creating an Upstash database directly on upstash.com — both are the same REST API underneath, just different env var names depending on which path provisioned it.
- **Options considered:** (a) tell the user to manually add `UPSTASH_REDIS_REST_URL`/`TOKEN` as extra env vars copying the `KV_REST_API_*` values; (b) make `lib/upstash.ts` accept either naming convention directly.
- **Choice:** (b).
- **Why:** (a) works but leaves a trap for next time (reconnecting or recreating the store would silently break it again); (b) fixes it at the one place that cares, permanently, with no manual step and no app-specific env var naming for the user to remember.
- **Agent's role:** asked the agent to add a temporary diagnostic endpoint to prove the env vars were genuinely absent (rather than guessing), fall back from `UPSTASH_REDIS_REST_URL`/`TOKEN` to `KV_REST_API_URL`/`TOKEN`, add a unit test for the Vercel-KV-naming path, and re-verify the full suite.
- **Commits:** `6943083`
- **Looking back:** same choice; the temporary `/api/health` endpoint was removed once the fix was confirmed working end to end (10/10 immediate create-then-read checks, plus a full browser rehearsal including a reload), since it had no purpose beyond this debugging session.

## Anything else

Built solo, 5-day window. This section and later decisions will grow as the build continues.

