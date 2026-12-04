import skillsData from "@/skills.json";
import type { Skill, SkillLevel, UserSkill } from "./types";

const SKILLS: Skill[] = skillsData as Skill[];

const byId = new Map<number, Skill>(SKILLS.map((s) => [s.id, s]));

/** Returns the skill graph as loaded from skills.json. */
export function allSkills(): Skill[] {
  return SKILLS;
}

export function getSkill(id: number): Skill | undefined {
  return byId.get(id);
}

export function skillName(id: number): string {
  return byId.get(id)?.name ?? `Unknown skill #${id}`;
}

/** Direct children of a skill (e.g. TypeScript, Node.js are children of JavaScript). */
export function childrenOf(id: number): Skill[] {
  return SKILLS.filter((s) => s.parent_id === id);
}

/** Walks up the tree from a skill to its root, returning [skill, parent, grandparent, ...]. */
export function ancestorsOf(id: number): Skill[] {
  const chain: Skill[] = [];
  let current = byId.get(id);
  const seen = new Set<number>();
  while (current && !seen.has(current.id)) {
    chain.push(current);
    seen.add(current.id);
    current = current.parent_id != null ? byId.get(current.parent_id) : undefined;
  }
  return chain;
}

/** Depth of a skill in the tree; root skills (parent_id === null) are depth 0. */
export function depthOf(id: number): number {
  return ancestorsOf(id).length - 1;
}

const LEVEL_RANK: Record<SkillLevel, number> = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export function levelRank(level: SkillLevel): number {
  return LEVEL_RANK[level];
}

/** True when the user already knows this skill at (at least) a "beginner" level. */
export function userHasSkill(skills: UserSkill[], skillId: number): boolean {
  const entry = skills.find((s) => s.skillId === skillId);
  return !!entry && levelRank(entry.level) >= levelRank("beginner");
}

/** True when the user knows this exact skill at (at least) the given level. */
export function userHasSkillAtLeast(
  skills: UserSkill[],
  skillId: number,
  minLevel: SkillLevel,
): boolean {
  const entry = skills.find((s) => s.skillId === skillId);
  return !!entry && levelRank(entry.level) >= levelRank(minLevel);
}

/** Skills that share the same parent as `id` (siblings in the graph), excluding `id` itself. */
export function siblingsOf(id: number): Skill[] {
  const skill = byId.get(id);
  if (!skill || skill.parent_id == null) return [];
  return SKILLS.filter((s) => s.parent_id === skill.parent_id && s.id !== id);
}

/**
 * Extension — "tells you what to skip, because you already know it from
 * another language": if the user already knows a sibling of `id` at
 * intermediate level or above, the transfer to `id` is usually fast. Returns
 * the first such sibling, if any.
 */
export function fastTrackVia(skills: UserSkill[], id: number): Skill | undefined {
  return siblingsOf(id).find((sibling) => userHasSkillAtLeast(skills, sibling.id, "intermediate"));
}

export function searchSkills(query: string): Skill[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SKILLS.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 20);
}
