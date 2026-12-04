import { z } from "zod";

/**
 * Centralized request validation. Using zod (rather than hand-rolled
 * `if (!x) return 400` checks) keeps the API routes declarative and gives
 * precise, consistent error messages — part of writing idiomatic
 * TypeScript for this stack.
 */

export const skillLevelSchema = z.enum(["none", "beginner", "intermediate", "advanced"]);

export const userSkillSchema = z.object({
  skillId: z.number().int().positive(),
  level: skillLevelSchema,
});

export const goalSchema = z.object({
  type: z.enum(["role", "project", "stack"]),
  description: z.string().trim().min(1, "goal.description is required"),
});

export const createProfileSchema = z.object({
  displayName: z.string().trim().min(1, "displayName is required"),
  goal: goalSchema,
  skills: z.array(userSkillSchema).default([]),
  targetSkillIds: z.array(z.number().int().positive()).optional(),
});

export const stepStatusSchema = z.enum(["todo", "in_progress", "done", "skipped"]);

export const progressUpdateSchema = z.object({
  stepId: z.string().trim().min(1, "stepId is required"),
  status: stepStatusSchema,
});

export const regenerateProfileSchema = z.object({
  goal: goalSchema.optional(),
  skills: z.array(userSkillSchema).optional(),
  targetSkillIds: z.array(z.number().int().positive()).optional(),
});

/** Formats the first zod issue into a short, user-facing message. */
export function firstIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request body";
}
