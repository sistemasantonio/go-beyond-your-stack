import { randomUUID } from "crypto";
import { inferTargetSkills } from "./agent";
import { generateLearningPath } from "./learningPath";
import { getProfileRecord, saveProfileRecord } from "./store";
import type { Goal, Profile, ProfileRecord, UserSkill } from "./types";

export interface CreateProfileInput {
  displayName: string;
  goal: Goal;
  skills: UserSkill[];
  /** Optional manual override; when omitted the agent infers targets from the goal text. */
  targetSkillIds?: number[];
}

export async function createProfile(input: CreateProfileInput): Promise<{
  record: ProfileRecord;
  agentUsed: boolean;
  agentNote: string;
}> {
  const now = new Date().toISOString();
  let targetSkillIds = input.targetSkillIds;
  let agentUsed = false;
  let inferenceNote = "Target skills were provided manually.";

  if (!targetSkillIds || targetSkillIds.length === 0) {
    const inferred = await inferTargetSkills(input.goal.description);
    targetSkillIds = inferred.skillIds;
    agentUsed = inferred.usedAgent;
    inferenceNote = inferred.note;
  }

  const profile: Profile = {
    id: randomUUID(),
    displayName: input.displayName,
    goal: input.goal,
    skills: input.skills,
    targetSkillIds,
    createdAt: now,
    updatedAt: now,
  };

  const path = await generateLearningPath(profile);
  const record: ProfileRecord = { profile, path };
  await saveProfileRecord(record);

  return { record, agentUsed: agentUsed || path.agentUsed, agentNote: inferenceNote };
}

export interface UpdateProfileInput {
  displayName?: string;
  goal?: Goal;
  skills?: UserSkill[];
  targetSkillIds?: number[];
}

/**
 * Updates a profile's skills/goal and regenerates the learning path,
 * carrying over progress on any step whose skill is still relevant — this is
 * the "what happens if the path changes" behaviour the progress-check
 * capability must demonstrate.
 */
export async function updateProfileAndRegenerate(
  id: string,
  updates: UpdateProfileInput,
): Promise<ProfileRecord | undefined> {
  const existing = await getProfileRecord(id);
  if (!existing) return undefined;

  const profile: Profile = {
    ...existing.profile,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  const path = await generateLearningPath(profile, existing.path.steps, existing.path.lastProgressAt);
  const record: ProfileRecord = { profile, path };
  await saveProfileRecord(record);
  return record;
}
