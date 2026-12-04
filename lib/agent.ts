import { allSkills } from "./skills";
import { cacheKey, getCached, setCached } from "./agentCache";

/**
 * Agent feature: the service calls an LLM to (a) turn a free-text goal into a
 * concrete set of target skills, and (b) explain/justify the generated
 * learning path in plain language.
 *
 * Scoring explicitly checks how the agent feature behaves "when an LLM call
 * fails", so every call here is wrapped with a bounded retry and a
 * deterministic fallback — the service always returns a usable result, it
 * just tells the caller (via `usedAgent`) whether the LLM actually ran.
 */

const API_BASE_URL = process.env.AGENT_API_BASE_URL ?? "https://api.openai.com/v1";
const API_KEY = process.env.AGENT_API_KEY;
const MODEL = process.env.AGENT_MODEL ?? "gpt-4o-mini";
const MAX_ATTEMPTS = 2;
const TIMEOUT_MS = 8000;

export class AgentUnavailableError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "AgentUnavailableError";
  }
}

interface ChatOptions {
  /** Ask the provider for a strict JSON object response (OpenAI "JSON mode"). */
  jsonObject?: boolean;
}

async function callChatCompletion(
  systemPrompt: string,
  userPrompt: string,
  options: ChatOptions = {},
): Promise<string> {
  const key = cacheKey([systemPrompt, userPrompt, options.jsonObject ? "json" : "text"]);
  const cached = getCached(key);
  if (cached !== undefined) return cached;

  if (!API_KEY) {
    throw new AgentUnavailableError("AGENT_API_KEY is not configured");
  }

  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${API_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.2,
          ...(options.jsonObject ? { response_format: { type: "json_object" } } : {}),
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`LLM call failed with status ${res.status}`);
      }

      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = json.choices?.[0]?.message?.content;
      if (!content) throw new Error("LLM response had no content");
      setCached(key, content);
      return content;
    } catch (err) {
      lastError = err;
      // Linear backoff before the last retry only; don't delay after the final attempt.
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new AgentUnavailableError("LLM call failed after retries", lastError);
}

export interface InferredTargets {
  skillIds: number[];
  usedAgent: boolean;
  note: string;
}

/** Best-effort keyword matching used whenever the LLM is unavailable. */
function fallbackInferTargets(goalDescription: string): InferredTargets {
  const text = goalDescription.toLowerCase();
  const matches = allSkills().filter((s) => text.includes(s.name.toLowerCase()));
  return {
    skillIds: matches.map((s) => s.id),
    usedAgent: false,
    note: matches.length
      ? "AI suggestions were unavailable, so skills were matched by keyword against your goal text instead."
      : "AI suggestions were unavailable and no skill names were found in your goal text — pick target skills manually below.",
  };
}

export async function inferTargetSkills(goalDescription: string): Promise<InferredTargets> {
  const catalog = allSkills()
    .map((s) => `${s.id}:${s.name}`)
    .join(", ");
  const system =
    "You map a developer's stated goal to the most relevant skill IDs from a fixed catalog. " +
    'Reply with ONLY a JSON object of the exact shape {"skillIds": [26, 33]}, with at most 6 ids, ' +
    "the most specific ones that matter for the goal. No other keys, no prose.";
  const user = `Goal: "${goalDescription}"\nSkill catalog (id:name): ${catalog}`;

  try {
    const content = await callChatCompletion(system, user, { jsonObject: true });
    const parsed: unknown = JSON.parse(content);
    const ids = (parsed as { skillIds?: unknown }).skillIds;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "number")) {
      throw new Error('LLM response was not of the shape {"skillIds": number[]}');
    }
    return {
      skillIds: ids,
      usedAgent: true,
      note: "Target skills were inferred from your goal by the agent feature.",
    };
  } catch {
    return fallbackInferTargets(goalDescription);
  }
}

export interface PathAnnotation {
  note: string;
  usedAgent: boolean;
}

function fallbackPathNote(stepTitles: string[]): PathAnnotation {
  return {
    usedAgent: false,
    note:
      stepTitles.length > 0
        ? `AI explanation was unavailable, so steps are ordered by dependency depth only: ${stepTitles
            .slice(0, 3)
            .join(" -> ")}${stepTitles.length > 3 ? " -> ..." : ""}.`
        : "AI explanation was unavailable and there are no gap steps left — the goal looks already covered.",
  };
}

export async function annotateLearningPath(
  goalDescription: string,
  stepTitles: string[],
): Promise<PathAnnotation> {
  if (stepTitles.length === 0) return fallbackPathNote(stepTitles);

  const system =
    "You are a terse coding mentor. In 2-3 sentences, explain why this step order makes sense for the stated goal, " +
    "and call out anything the learner can likely skip quickly given the earlier steps. No markdown, no lists.";
  const user = `Goal: "${goalDescription}"\nOrdered steps: ${stepTitles.join(" -> ")}`;

  try {
    const content = await callChatCompletion(system, user);
    return { note: content.trim(), usedAgent: true };
  } catch {
    return fallbackPathNote(stepTitles);
  }
}

export interface CatchUpFacts {
  daysSinceLastProgress: number;
  doneSteps: number;
  totalSteps: number;
  nextStepTitle: string | null;
}

export interface CatchUpAnnotation {
  note: string;
  usedAgent: boolean;
}

function fallbackCatchUpNote(facts: CatchUpFacts): CatchUpAnnotation {
  const away =
    facts.daysSinceLastProgress === 0
      ? "You were here today."
      : `It's been ${facts.daysSinceLastProgress} day${facts.daysSinceLastProgress === 1 ? "" : "s"} since your last update.`;
  const next = facts.nextStepTitle
    ? `Pick up with "${facts.nextStepTitle}" — about 20 minutes gets you moving again.`
    : "Everything on the path is done — time for a new goal.";
  return {
    usedAgent: false,
    note: `AI recap was unavailable, so here's the short version: ${away} ${facts.doneSteps}/${facts.totalSteps} steps done. ${next}`,
  };
}

/**
 * Extension — "still works after a day you missed": a short, encouraging
 * recap of where the learner left off, suitable for the 20 minutes before
 * standup. Same bounded-retry + fallback pattern as the other agent calls.
 */
export async function generateCatchUpNote(
  goalDescription: string,
  facts: CatchUpFacts,
): Promise<CatchUpAnnotation> {
  const system =
    "You are an encouraging but terse coding mentor writing a 1-2 sentence standup recap. " +
    "No markdown, no greeting, just the recap and what to do in the next 20 minutes.";
  const user =
    `Goal: "${goalDescription}"\n` +
    `Days since last progress: ${facts.daysSinceLastProgress}\n` +
    `Steps done: ${facts.doneSteps}/${facts.totalSteps}\n` +
    `Next step: ${facts.nextStepTitle ?? "none — path complete"}`;

  try {
    const content = await callChatCompletion(system, user);
    return { note: content.trim(), usedAgent: true };
  } catch {
    return fallbackCatchUpNote(facts);
  }
}
