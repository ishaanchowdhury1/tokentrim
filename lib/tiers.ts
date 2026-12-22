import type { Model, Scores } from "./catalog";
import type { Quality, Task } from "./workload";

/** 3 = frontier, 2 = strong, 1 = basic, 0 = tested and too weak, null = no public score. */
export type Tier = 0 | 1 | 2 | 3 | null;

export const TIER_NAMES: Record<string, string> = {
  "3": "Frontier", "2": "Strong", "1": "Basic", "0": "Too weak", null: "Unrated",
};

export const REQUIRED_TIER: Record<Quality, 1 | 2 | 3> = { frontier: 3, good: 2, cheapest: 1 };

interface Rule {
  score: keyof Scores;
  /** Minimum score for tiers 3, 2 and 1. */
  cutoffs: readonly [number, number, number];
}

const GENERAL: Rule = { score: "general", cutoffs: [54, 33, 20] };
const EASY_TEXT: Rule = { score: "general", cutoffs: [47, 33, 20] };
const AGENT: Rule = { score: "agentic", cutoffs: [60, 40, 30] };
const CODE: Rule = { score: "coding", cutoffs: [77, 66, 55] };

/** Rules are tried in order: the first one with a published score decides. */
export const TIER_RULES: Record<Task, readonly Rule[]> = {
  chat: [GENERAL],
  rag: [GENERAL],
  classification: [EASY_TEXT],
  summarisation: [EASY_TEXT],
  code: [CODE, AGENT],
  agentic: [AGENT],
};

export function tierFor(model: Model, task: Task): Tier {
  for (const { score, cutoffs } of TIER_RULES[task]) {
    const value = model.scores[score];
    if (value === undefined) continue;
    if (value >= cutoffs[0]) return 3;
    if (value >= cutoffs[1]) return 2;
    if (value >= cutoffs[2]) return 1;
    return 0;
  }
  return null;
}
