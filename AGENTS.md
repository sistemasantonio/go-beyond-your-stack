<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project agent configuration — "Go beyond your stack"

This file doubles as the hackathon's required "agent configuration" artifact.

- **Stack:** TypeScript (Node.js) / Next.js App Router. Keep all five core
  capabilities (skill profile, gap analysis, learning path, progress check,
  agent feature) implemented in this stack — extensions on top may use other
  tech, but the core must stay here per the official challenge clarification.
- **Decision log discipline:** every non-trivial decision gets an entry in
  `.worklog/README.md` with an ID (`D1`, `D2`, ...), committed in the same
  commit as the first code that implements it, and every commit implementing
  it carries a `Decision: D<n>` trailer. Do not batch log entries at the end.
- **Never commit secrets.** No API keys, tokens, or `.env*` values in the
  repo, logs, or `data/store.json`.
- **Agent feature failure handling is a scored requirement.** `lib/agent.ts`
  must always return a usable result and clearly flag (`usedAgent: boolean`)
  whether the LLM actually ran or the deterministic fallback did. Don't
  "fix" this by making the fallback silent — the UI is meant to show it.
- **Judging environment is unix-first** (per hackathon staff in Slack). Avoid
  Windows-only APIs; if developing on Windows, run and test in WSL.
