import { describe, expect, it } from "vitest";
import {
  buildCatchUpSummary,
  generateLearningPath,
  progressSummary,
  updateStepStatus,
} from "./learningPath";
import type { LearningPath, Profile } from "./types";

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  const now = new Date().toISOString();
  return {
    id: "test-profile",
    displayName: "Test User",
    goal: { type: "stack", description: "Become productive in TypeScript" },
    skills: [],
    targetSkillIds: [26], // TypeScript
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("generateLearningPath", () => {
  it("estimates more time for a target than for a prerequisite, with matching chunk counts", async () => {
    const path = await generateLearningPath(makeProfile());
    const js = path.steps.find((s) => s.skillId === 7)!;
    const ts = path.steps.find((s) => s.skillId === 26)!;
    expect(js.estimatedMinutes).toBe(90);
    expect(js.chunks).toBe(5); // ceil(90 / 20)
    expect(ts.estimatedMinutes).toBe(180);
    expect(ts.chunks).toBe(9); // ceil(180 / 20)
  });

  it("halves the estimate (fast-track) when a sibling skill is already known", async () => {
    const profile = makeProfile({ skills: [{ skillId: 33, level: "advanced" }] }); // knows Node.js
    const path = await generateLearningPath(profile);
    const ts = path.steps.find((s) => s.skillId === 26)!;
    expect(ts.fastTrack?.viaSkillId).toBe(33);
    expect(ts.estimatedMinutes).toBe(90); // half of 180
    expect(ts.rationale).toContain("Fast-track");
  });

  it("always returns a usable agent note, even without an LLM configured", async () => {
    const path = await generateLearningPath(makeProfile());
    expect(path.agentUsed).toBe(false); // no AGENT_API_KEY in the test environment
    expect(path.agentNote.length).toBeGreaterThan(0);
  });

  it("preserves a step's status across regeneration when its skill is still on the path", async () => {
    const first = await generateLearningPath(makeProfile());
    const jsStep = first.steps.find((s) => s.skillId === 7)!;
    const withProgress = updateStepStatus(first, jsStep.id, "done");

    const second = await generateLearningPath(makeProfile(), withProgress.steps);
    const jsStepAfter = second.steps.find((s) => s.skillId === 7)!;
    expect(jsStepAfter.status).toBe("done");
  });
});

describe("progressSummary", () => {
  it("computes percent complete and the next actionable step", async () => {
    const path = await generateLearningPath(makeProfile());
    const jsStep = path.steps.find((s) => s.skillId === 7)!;
    const withProgress = updateStepStatus(path, jsStep.id, "done");

    const summary = progressSummary(withProgress);
    expect(summary.doneSteps).toBe(1);
    expect(summary.totalSteps).toBe(2);
    expect(summary.percentComplete).toBe(50);
    expect(summary.nextStep?.skillId).toBe(26);
  });
});

describe("buildCatchUpSummary", () => {
  it("reports days since last progress and a next chunk suggestion", async () => {
    const profile = makeProfile();
    const path = await generateLearningPath(profile);
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000).toISOString();
    const stalePath: LearningPath = { ...path, lastProgressAt: twoDaysAgo };

    const catchUp = await buildCatchUpSummary(profile, stalePath);
    expect(catchUp.daysSinceLastProgress).toBe(2);
    expect(catchUp.nextChunkMinutes).toBeGreaterThan(0);
    expect(catchUp.note.length).toBeGreaterThan(0);
  });
});
