import { randomUUID } from "crypto";
import { computeGap, type GapItem } from "./gapAnalysis";
import { annotateLearningPath, generateCatchUpNote } from "./agent";
import type { CatchUpSummary, LearningPath, LearningStep, Profile, StepStatus } from "./types";

const CHUNK_MINUTES = 20;
const MIN_FAST_TRACK_MINUTES = 30;

/** Rough effort heuristic: prerequisites are usually quicker refreshers than the target skill itself. */
function baseMinutes(reason: GapItem["reason"]): number {
  return reason === "target" ? 180 : 90;
}

/**
 * Extension — "a tool that tells you what to skip, because you already know
 * it from another language": a known sibling skill halves the estimate
 * (floored at a sensible minimum), since the transfer is usually fast.
 */
function estimateMinutes(item: GapItem): number {
  const base = baseMinutes(item.reason);
  return item.fastTrack ? Math.max(MIN_FAST_TRACK_MINUTES, Math.round(base / 2)) : base;
}

function chunksFor(minutes: number): number {
  return Math.max(1, Math.ceil(minutes / CHUNK_MINUTES));
}

/**
 * Builds a fresh learning path from the profile's current skills/goal,
 * preserving the status of any step whose skill was already in a previous
 * path (so marking something "done" survives a goal edit / regeneration).
 */
export async function generateLearningPath(
  profile: Profile,
  previousSteps: LearningStep[] = [],
  previousLastProgressAt?: string,
): Promise<LearningPath> {
  const gap = computeGap(profile.targetSkillIds, profile.skills);
  const previousStatusBySkill = new Map(previousSteps.map((s) => [s.skillId, s.status]));

  const steps: LearningStep[] = gap.map((item, index) => {
    const estimatedMinutes = estimateMinutes(item);
    return {
      id: randomUUID(),
      skillId: item.skill.id,
      title: item.skill.name,
      rationale: item.fastTrack
        ? `Fast-track: you already know ${item.fastTrack.viaSkillName} — this should transfer quickly.`
        : item.reason === "target"
          ? "Directly required for your stated goal."
          : "Prerequisite: used by a skill your goal needs.",
      estimatedMinutes,
      order: index,
      status: previousStatusBySkill.get(item.skill.id) ?? "todo",
      fastTrack: item.fastTrack,
      chunks: chunksFor(estimatedMinutes),
    };
  });

  const annotation = await annotateLearningPath(
    profile.goal.description,
    steps.map((s) => s.title),
  );

  return {
    profileId: profile.id,
    steps,
    generatedAt: new Date().toISOString(),
    agentUsed: annotation.usedAgent,
    agentNote: annotation.note,
    lastProgressAt: previousLastProgressAt ?? new Date().toISOString(),
  };
}

export function updateStepStatus(
  path: LearningPath,
  stepId: string,
  status: StepStatus,
): LearningPath {
  return {
    ...path,
    steps: path.steps.map((s) => (s.id === stepId ? { ...s, status } : s)),
    lastProgressAt: new Date().toISOString(),
  };
}

export function progressSummary(path: LearningPath) {
  const total = path.steps.length;
  const done = path.steps.filter((s) => s.status === "done").length;
  const nextStep = path.steps.find((s) => s.status === "todo" || s.status === "in_progress") ?? null;
  return {
    totalSteps: total,
    doneSteps: done,
    percentComplete: total === 0 ? 100 : Math.round((done / total) * 100),
    nextStep,
  };
}

/**
 * Extension — "a path that fits into the 20 minutes before standup and
 * still works after a day you missed": summarizes where the user left off,
 * in days, and suggests a single ~20-minute chunk to do right now.
 */
export async function buildCatchUpSummary(
  profile: Profile,
  path: LearningPath,
): Promise<CatchUpSummary> {
  const summary = progressSummary(path);
  const lastProgress = new Date(path.lastProgressAt).getTime();
  const daysSinceLastProgress = Math.max(
    0,
    Math.floor((Date.now() - lastProgress) / (1000 * 60 * 60 * 24)),
  );
  const nextChunkMinutes = summary.nextStep
    ? Math.min(CHUNK_MINUTES, summary.nextStep.estimatedMinutes)
    : 0;

  const annotation = await generateCatchUpNote(profile.goal.description, {
    daysSinceLastProgress,
    doneSteps: summary.doneSteps,
    totalSteps: summary.totalSteps,
    nextStepTitle: summary.nextStep?.title ?? null,
  });

  return {
    ...summary,
    daysSinceLastProgress,
    nextChunkMinutes,
    note: annotation.note,
    usedAgent: annotation.usedAgent,
  };
}

