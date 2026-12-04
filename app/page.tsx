"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { GoalType, Skill, SkillLevel } from "@/lib/types";

interface KnownSkill {
  skillId: number;
  level: SkillLevel;
}

const LEVELS: SkillLevel[] = ["beginner", "intermediate", "advanced"];
const GOAL_TYPES: { value: GoalType; label: string }[] = [
  { value: "role", label: "A role" },
  { value: "project", label: "A project" },
  { value: "stack", label: "A new stack" },
];

export default function HomePage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [goalType, setGoalType] = useState<GoalType>("stack");
  const [goalDescription, setGoalDescription] = useState("");
  const [catalog, setCatalog] = useState<Skill[]>([]);
  const [query, setQuery] = useState("");
  const [known, setKnown] = useState<KnownSkill[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((data: { skills: Skill[] }) => setCatalog(data.skills))
      .catch(() => setError("Could not load the skill catalog."));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter((s) => s.name.toLowerCase().includes(q))
      .filter((s) => !known.some((k) => k.skillId === s.id))
      .slice(0, 8);
  }, [catalog, query, known]);

  const skillById = useMemo(() => new Map(catalog.map((s) => [s.id, s])), [catalog]);

  function addKnown(skillId: number) {
    setKnown((prev) => [...prev, { skillId, level: "intermediate" }]);
    setQuery("");
  }

  function removeKnown(skillId: number) {
    setKnown((prev) => prev.filter((k) => k.skillId !== skillId));
  }

  function setLevel(skillId: number, level: SkillLevel) {
    setKnown((prev) => prev.map((k) => (k.skillId === skillId ? { ...k, level } : k)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!displayName.trim() || !goalDescription.trim()) {
      setError("Please fill in your name and your goal.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          goal: { type: goalType, description: goalDescription },
          skills: known,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Could not create your learning path.");
      }
      const data = (await res.json()) as { record: { profile: { id: string } } };
      router.push(`/dashboard/${data.record.profile.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Go beyond your stack</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Tell us what you already know and where you want to go. We&apos;ll generate a
        step-by-step learning path, powered by an agent feature that explains the order
        it chose.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div>
          <label className="block text-sm font-medium" htmlFor="displayName">
            Your name
          </label>
          <input
            id="displayName"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Ada Lovelace"
          />
        </div>

        <div>
          <span className="block text-sm font-medium">Your goal is...</span>
          <div className="mt-1 flex gap-2">
            {GOAL_TYPES.map((g) => (
              <button
                type="button"
                key={g.value}
                onClick={() => setGoalType(g.value)}
                className={`rounded-md border px-3 py-1.5 text-sm ${
                  goalType === g.value
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 text-neutral-700"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <textarea
            className="mt-2 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            rows={3}
            value={goalDescription}
            onChange={(e) => setGoalDescription(e.target.value)}
            placeholder="e.g. Become productive in Go on a small HTTP API within two weeks"
          />
          <p className="mt-1 text-xs text-neutral-500">
            Leave target skills to the agent feature below, or search and add them yourself.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium" htmlFor="skillSearch">
            Skills you already have
          </label>
          <input
            id="skillSearch"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills, e.g. JavaScript"
          />
          {filtered.length > 0 && (
            <ul className="mt-1 divide-y rounded-md border border-neutral-200 text-sm">
              {filtered.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="w-full px-3 py-1.5 text-left hover:bg-neutral-50"
                    onClick={() => addKnown(s.id)}
                  >
                    + {s.name}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {known.length > 0 && (
            <ul className="mt-3 space-y-2">
              {known.map((k) => (
                <li key={k.skillId} className="flex items-center gap-2 text-sm">
                  <span className="min-w-32">{skillById.get(k.skillId)?.name ?? k.skillId}</span>
                  <select
                    className="rounded-md border border-neutral-300 px-2 py-1 text-xs"
                    value={k.level}
                    onChange={(e) => setLevel(k.skillId, e.target.value as SkillLevel)}
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="text-xs text-red-600"
                    onClick={() => removeKnown(k.skillId)}
                  >
                    remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Building your path..." : "Generate my learning path"}
        </button>
      </form>
    </main>
  );
}
