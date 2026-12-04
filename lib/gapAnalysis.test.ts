import { describe, expect, it } from "vitest";
import { computeGap } from "./gapAnalysis";

describe("computeGap", () => {
  it("includes the target and its unmet prerequisites, prerequisites first", () => {
    const gap = computeGap([26], []); // TypeScript, no known skills
    expect(gap.map((g) => g.skill.id)).toEqual([7, 26]); // JavaScript, then TypeScript
    expect(gap.find((g) => g.skill.id === 26)?.reason).toBe("target");
    expect(gap.find((g) => g.skill.id === 7)?.reason).toBe("prerequisite-of-target");
  });

  it("excludes skills the user already knows", () => {
    const gap = computeGap([26], [{ skillId: 7, level: "beginner" }]);
    expect(gap.map((g) => g.skill.id)).toEqual([26]);
  });

  it("still lists an ancestor as a gap even if the target itself is known", () => {
    // Knowing TypeScript doesn't imply the user explicitly listed JavaScript too.
    const gap = computeGap([26], [{ skillId: 26, level: "beginner" }]);
    expect(gap.map((g) => g.skill.id)).toEqual([7]);
  });

  it("returns nothing when the user already knows the full ancestor chain", () => {
    const gap = computeGap(
      [26],
      [
        { skillId: 26, level: "beginner" },
        { skillId: 7, level: "beginner" },
      ],
    );
    expect(gap).toEqual([]);
  });

  it("flags a fast-track when a known sibling skill exists", () => {
    const gap = computeGap([26], [{ skillId: 33, level: "advanced" }]); // knows Node.js
    const typescriptItem = gap.find((g) => g.skill.id === 26);
    expect(typescriptItem?.fastTrack?.viaSkillId).toBe(33);
  });

  it("de-duplicates shared prerequisites across multiple targets", () => {
    const gap = computeGap([26, 33], []); // TypeScript and Node.js share parent JavaScript
    const jsOccurrences = gap.filter((g) => g.skill.id === 7);
    expect(jsOccurrences).toHaveLength(1);
  });
});
