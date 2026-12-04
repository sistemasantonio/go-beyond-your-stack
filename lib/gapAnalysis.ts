import { ancestorsOf, depthOf, fastTrackVia, getSkill, userHasSkill } from "./skills";
import type { Skill, UserSkill } from "./types";

export interface GapItem {
  skill: Skill;
  depth: number;
  /** Why this skill is in the gap: it's a target, or a prerequisite of one. */
  reason: "target" | "prerequisite-of-target";
  /** Extension: set when a known sibling skill makes this step a fast transfer. */
  fastTrack?: { viaSkillId: number; viaSkillName: string };
}

/**
 * Expands a set of target skill ids into the target skills themselves plus
 * every ancestor (prerequisite) not already known, then removes anything the
 * user already has at beginner level or above.
 */
export function computeGap(targetSkillIds: number[], userSkills: UserSkill[]): GapItem[] {
  const seen = new Map<number, GapItem>();

  for (const targetId of targetSkillIds) {
    const target = getSkill(targetId);
    if (!target) continue;

    const chain = ancestorsOf(targetId); // [target, parent, grandparent, ...]
    chain.forEach((skill, index) => {
      if (userHasSkill(userSkills, skill.id)) return; // already known, not a gap
      if (seen.has(skill.id)) return;

      const sibling = fastTrackVia(userSkills, skill.id);
      seen.set(skill.id, {
        skill,
        depth: depthOf(skill.id),
        reason: index === 0 ? "target" : "prerequisite-of-target",
        fastTrack: sibling ? { viaSkillId: sibling.id, viaSkillName: sibling.name } : undefined,
      });
    });
  }

  // Prerequisites first (shallower depth = closer to the root = learn earlier).
  return [...seen.values()].sort((a, b) => a.depth - b.depth);
}
