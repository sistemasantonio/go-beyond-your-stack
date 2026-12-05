"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type {
  CatchUpSummary,
  LearningPath,
  Profile,
  ProgressSummary,
  Skill,
  SkillLevel,
  StepStatus,
} from "@/lib/types";

interface RecordResponse {
  profile: Profile;
  path: LearningPath;
  summary: ProgressSummary;
}

const STATUS_CYCLE: Record<StepStatus, StepStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
  skipped: "todo",
};

const STATUS_LABEL: Record<StepStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
  skipped: "Skipped",
};

const STATUS_COLOR: Record<StepStatus, string> = {
  todo: "bg-neutral-100 text-neutral-700",
  in_progress: "bg-amber-100 text-amber-800",
  done: "bg-emerald-100 text-emerald-800",
  skipped: "bg-neutral-200 text-neutral-500",
};

/**
 * A profile is often read moments after it's created (the home page
 * redirects to the dashboard immediately after POST /api/profiles succeeds).
 * On a durable but eventually-consistent backend (e.g. a multi-region
 * Redis), the very next read can briefly race the write, so retry a 404 a
 * few times with backoff before giving up.
 */
async function fetchWithRetry(url: string, maxAttempts = 5): Promise<Response> {
  let lastResponse: Response | undefined;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok || res.status !== 404 || attempt === maxAttempts) return res;
    lastResponse = res;
    await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
  }
  return lastResponse!;
}

export default function DashboardClient({ id }: { id: string }) {
  const [data, setData] = useState<RecordResponse | null>(null);
  const [catchUp, setCatchUp] = useState<CatchUpSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyStepId, setBusyStepId] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<Skill[]>([]);
  const [addQuery, setAddQuery] = useState("");
  const [addLevel, setAddLevel] = useState<SkillLevel>("intermediate");
  const [regenerating, setRegenerating] = useState(false);

  const load = useCallback(async () => {
    const res = await fetchWithRetry(`/api/profiles/${id}`);
    if (!res.ok) {
      setError("Profile not found. Did you start from the home page?");
      return;
    }
    setData((await res.json()) as RecordResponse);
  }, [id]);

  const loadCatchUp = useCallback(async () => {
    const res = await fetchWithRetry(`/api/profiles/${id}/catchup`);
    if (res.ok) {
      const body = (await res.json()) as { catchUp: CatchUpSummary };
      setCatchUp(body.catchUp);
    }
  }, [id]);

  useEffect(() => {
    // Standard client-side fetch-on-mount: load the profile + catalog once
    // the component mounts. The data only exists after a POST elsewhere
    // (profile creation), so there's no way to have it before this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    loadCatchUp();
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d: { skills: Skill[] }) => setCatalog(d.skills));
  }, [load, loadCatchUp]);

  const filteredCatalog = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    if (!q) return [];
    return catalog.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 6);
  }, [addQuery, catalog]);

  async function cycleStatus(stepId: string, current: StepStatus) {
    setBusyStepId(stepId);
    try {
      const res = await fetch(`/api/profiles/${id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepId, status: STATUS_CYCLE[current] }),
      });
      if (res.ok) {
        setData((await res.json()) as RecordResponse);
        loadCatchUp();
      }
    } finally {
      setBusyStepId(null);
    }
  }

  async function addKnownSkillAndRegenerate(skillId: number) {
    if (!data) return;
    setRegenerating(true);
    setAddQuery("");
    try {
      const nextSkills = [...data.profile.skills, { skillId, level: addLevel }];
      const res = await fetch(`/api/profiles/${id}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: nextSkills }),
      });
      if (res.ok) {
        setData((await res.json()) as RecordResponse);
        loadCatchUp();
      }
    } finally {
      setRegenerating(false);
    }
  }

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="text-sm text-red-600">{error}</p>
        <Link className="mt-4 inline-block text-sm underline" href="/">
          Back to start
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="text-sm text-neutral-500">Loading your learning path...</p>
      </main>
    );
  }

  const { profile, path, summary } = data;
  const skillById = new Map(catalog.map((s) => [s.id, s]));

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/" className="text-xs text-neutral-500 underline">
        &larr; New profile
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{profile.displayName}&apos;s learning path</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Goal ({profile.goal.type}): {profile.goal.description}
      </p>

      {/* Extension: catch-up / 20-minutes-before-standup summary */}
      {catchUp && (
        <section className="mt-6 rounded-md border border-sky-200 bg-sky-50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-sky-700">
              Catch-up
            </h2>
            <span className="text-xs text-sky-700">
              {catchUp.daysSinceLastProgress === 0
                ? "Last active today"
                : `${catchUp.daysSinceLastProgress} day${catchUp.daysSinceLastProgress === 1 ? "" : "s"} since last update`}
            </span>
          </div>
          <p className="mt-2 text-sm text-sky-900">{catchUp.note}</p>
          {catchUp.nextStep && (
            <p className="mt-1 text-xs text-sky-700">
              Suggested right now: <strong>{catchUp.nextChunkMinutes} min</strong> on &quot;
              {catchUp.nextStep.title}&quot; — fits before standup.
            </p>
          )}
        </section>
      )}

      {/* Skill profile */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Skill profile
        </h2>
        {profile.skills.length === 0 ? (
          <p className="mt-1 text-sm text-neutral-500">No known skills recorded yet.</p>
        ) : (
          <ul className="mt-1 flex flex-wrap gap-2">
            {profile.skills.map((s) => (
              <li
                key={s.skillId}
                className="rounded-full border border-neutral-300 px-3 py-1 text-xs"
              >
                {skillById.get(s.skillId)?.name ?? s.skillId} &middot; {s.level}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Progress check */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Progress check
        </h2>
        <div className="mt-2 h-2 w-full rounded-full bg-neutral-200">
          <div
            className="h-2 rounded-full bg-neutral-900 transition-all"
            style={{ width: `${summary.percentComplete}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-neutral-600">
          {summary.doneSteps}/{summary.totalSteps} steps done ({summary.percentComplete}%).{" "}
          {summary.nextStep ? (
            <>
              Next up: <strong>{summary.nextStep.title}</strong>
            </>
          ) : (
            "Nothing left on the path — goal reached!"
          )}
        </p>
      </section>

      {/* Agent feature */}
      <section className="mt-6 rounded-md border border-neutral-200 p-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              path.agentUsed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}
          >
            {path.agentUsed ? "Agent feature: live" : "Agent feature: fallback (LLM unavailable)"}
          </span>
        </div>
        <p className="mt-2 text-sm text-neutral-700">{path.agentNote}</p>
      </section>

      {/* Gap analysis + learning path */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Learning path (gap &rarr; steps)
        </h2>
        {path.steps.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">
            No gaps found — either the goal has no target skills yet, or you already know
            everything required.
          </p>
        ) : (
          <ol className="mt-2 space-y-2">
            {path.steps.map((step, i) => (
              <li
                key={step.id}
                className="flex items-start justify-between gap-3 rounded-md border border-neutral-200 p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {i + 1}. {step.title}{" "}
                    <span className="font-normal text-neutral-500">
                      (~{step.estimatedMinutes} min &middot; {step.chunks} &times; 20-min chunk
                      {step.chunks === 1 ? "" : "s"})
                    </span>
                  </p>
                  <p className="text-xs text-neutral-500">{step.rationale}</p>
                  {step.fastTrack && (
                    <span className="mt-1 inline-block rounded-full bg-violet-100 px-2 py-0.5 text-[11px] text-violet-800">
                      ⚡ Fast-track via {step.fastTrack.viaSkillName}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => cycleStatus(step.id, step.status)}
                  disabled={busyStepId === step.id}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs ${STATUS_COLOR[step.status]}`}
                >
                  {STATUS_LABEL[step.status]}
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Add a known skill -> demonstrates path regeneration */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Already know one of these? Update and regenerate
        </h2>
        <div className="mt-2 flex gap-2">
          <input
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Search a skill you already have"
            value={addQuery}
            onChange={(e) => setAddQuery(e.target.value)}
          />
          <select
            className="rounded-md border border-neutral-300 px-2 py-2 text-xs"
            value={addLevel}
            onChange={(e) => setAddLevel(e.target.value as SkillLevel)}
          >
            <option value="beginner">beginner</option>
            <option value="intermediate">intermediate</option>
            <option value="advanced">advanced</option>
          </select>
        </div>
        {filteredCatalog.length > 0 && (
          <ul className="mt-1 divide-y rounded-md border border-neutral-200 text-sm">
            {filteredCatalog.map((s) => (
              <li key={s.id}>
                <button
                  disabled={regenerating}
                  className="w-full px-3 py-1.5 text-left hover:bg-neutral-50"
                  onClick={() => addKnownSkillAndRegenerate(s.id)}
                >
                  + {s.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        {regenerating && <p className="mt-1 text-xs text-neutral-500">Regenerating path...</p>}
      </section>
    </main>
  );
}
