import { describe, expect, it } from "vitest";
import { ancestorsOf, depthOf, fastTrackVia, siblingsOf } from "./skills";

// Known fixed nodes from skills.json: JavaScript (7, root) -> TypeScript (26), Node.js (33).
describe("skills graph helpers", () => {
  it("walks ancestors from a skill up to its root", () => {
    const chain = ancestorsOf(26).map((s) => s.id);
    expect(chain).toEqual([26, 7]);
  });

  it("computes depth relative to the root", () => {
    expect(depthOf(7)).toBe(0);
    expect(depthOf(26)).toBe(1);
  });

  it("finds siblings that share the same parent", () => {
    const siblingIds = siblingsOf(26).map((s) => s.id);
    expect(siblingIds).toContain(33); // Node.js, also a child of JavaScript
    expect(siblingIds).not.toContain(26);
  });

  it("suggests a fast-track sibling when the user knows one at intermediate+", () => {
    const sibling = fastTrackVia([{ skillId: 33, level: "intermediate" }], 26);
    expect(sibling?.id).toBe(33);
  });

  it("does not suggest a fast-track when the known sibling is below intermediate", () => {
    const sibling = fastTrackVia([{ skillId: 33, level: "beginner" }], 26);
    expect(sibling).toBeUndefined();
  });
});
