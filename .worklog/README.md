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
| Extensions built, if any | — |

## Decisions

### D1. Framework and run mode: Next.js (TypeScript) with Cache Components disabled

- **When:** day 1
- **Area:** architecture
- **Context:** needed one stack covering both the UI and the five core-capability endpoints, inside the assigned "Close" distance (TypeScript (Node.js) or Python). Scaffolding also hit Next.js 16's new "Cache Components" feature, which failed the production build because every route here serves per-user dynamic data.
- **Options considered:** (a) a plain Express API plus a separate static frontend; (b) Next.js App Router with API routes and pages in one app, Cache Components left on; (c) Next.js App Router with Cache Components disabled.
- **Choice:** (c) — Next.js App Router, Cache Components off.
- **Why:** one app, one `npm run dev`, idiomatic TypeScript/Node.js routing for both the UI and the five endpoints. Cache Components assumes a static/dynamic split that doesn't apply here — every page needs a specific profile's live data — so leaving it on only produced prerender build failures for no benefit.
- **Agent's role:** asked the agent to scaffold with `create-next-app`, then diagnose and fix the two build failures it produced (a blocking `useParams()` call, and the Cache Components prerender error) instead of hand-rolling a bundler setup.
- **Commits:** filled in as you go
- **Looking back:** same choice. With more time I'd revisit Cache Components once the app has genuinely static routes (e.g. a public landing page).

## Anything else

Built solo, 5-day window. This section and later decisions will grow as the build continues.

