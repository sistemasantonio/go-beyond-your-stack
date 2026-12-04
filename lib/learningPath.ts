import { randomUUID } from "crypto";
import { computeGap } from "./gapAnalysis";
import { annotateLearningPath } from "./agent";
import type { LearningPath, LearningStep, Profile, StepStatus } from "./types";

/** Rough effort heuristic: prerequisites are usually quicker refreshers than the target skill itself. */
function estimateMinutes(reason: "target" | "prerequisite-of-target"): number {
  return reason === "target" ? 180 : 90;
}

/**
 * Builds a fresh learning path from the profile's current skills/goal,
 * preserving the status of any step whose skill was already in a previous
 * path (so marking something "done" survives a goal edit / regeneration).
 */
export async function generateLearningPath(
  profile: Profile,
  previousSteps: LearningStep[] = [],
): Promise<LearningPath> {
  const gap = computeGap(profile.targetSkillIds, profile.skills);
  const previousStatusBySkill = new Map(previousSteps.map((s) => [s.skillId, s.status]));

  const steps: LearningStep[] = gap.map((item, index) => ({
    id: randomUUID(),
    skillId: item.skill.id,
    title: item.skill.name,
    rationale:
      item.reason === "target"
        ? "Directly required for your stated goal."
        : "Prerequisite: used by a skill your goal needs.",
    estimatedMinutes: estimateMinutes(item.reason),
    order: index,
    status: previousStatusBySkill.get(item.skill.id) ?? "todo",
  }));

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
