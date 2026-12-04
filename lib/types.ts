/** Domain types for the "Go beyond your stack" learning-path service. */

export type SkillLevel = "none" | "beginner" | "intermediate" | "advanced";

/** A node in the skill graph loaded from skills.json. */
export interface Skill {
  id: number;
  name: string;
  parent_id: number | null;
}

/** A skill the user already has, at a given level. */
export interface UserSkill {
  skillId: number;
  level: SkillLevel;
}

export type GoalType = "role" | "project" | "stack";

export interface Goal {
  type: GoalType;
  description: string;
}

export interface Profile {
  id: string;
  displayName: string;
  goal: Goal;
  skills: UserSkill[];
  /** Skill IDs the agent (or the user) decided are required for the goal. */
  targetSkillIds: number[];
  createdAt: string;
  updatedAt: string;
}

export type StepStatus = "todo" | "in_progress" | "done" | "skipped";

export interface LearningStep {
  id: string;
  skillId: number;
  title: string;
  /** Why this step is on the path (dependency reasoning, agent note, etc). */
  rationale: string;
  estimatedMinutes: number;
  order: number;
  status: StepStatus;
  /** Extension: set when a sibling skill the user already knows let us fast-track this step. */
  fastTrack?: { viaSkillId: number; viaSkillName: string };
  /** Extension: how many ~20-minute chunks this step breaks into (fits before standup). */
  chunks: number;
}

export interface LearningPath {
  profileId: string;
  steps: LearningStep[];
  generatedAt: string;
  /** True when the agent feature produced the ordering/rationale, false when the deterministic fallback ran. */
  agentUsed: boolean;
  agentNote: string;
  /** Extension: last time a step's status changed, used for the "catch-up" summary. */
  lastProgressAt: string;
}

export interface ProgressSummary {
  totalSteps: number;
  doneSteps: number;
  percentComplete: number;
  nextStep: LearningStep | null;
}

/** Extension: "fits into 20 minutes before standup, still works after a day you missed." */
export interface CatchUpSummary {
  daysSinceLastProgress: number;
  doneSteps: number;
  totalSteps: number;
  percentComplete: number;
  nextStep: LearningStep | null;
  /** How many ~20-minute chunks are left on the next step, suggested for right now. */
  nextChunkMinutes: number;
  /** Agent-authored (or fallback) one-paragraph recap. */
  note: string;
  usedAgent: boolean;
}

export interface ProfileRecord {
  profile: Profile;
  path: LearningPath;
}

export interface StoreData {
  profiles: Record<string, ProfileRecord>;
}
