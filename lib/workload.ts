import { z } from "zod";
import { isModelId, PROVIDER_IDS, type ProviderId } from "./catalog";

export const TASKS = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
} as const;
export type Task = keyof typeof TASKS;
export const TASK_IDS = Object.keys(TASKS) as [Task, ...Task[]];

export const QUALITIES = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
} as const;
export type Quality = keyof typeof QUALITIES;
export const QUALITY_IDS = Object.keys(QUALITIES) as [Quality, ...Quality[]];

/** One job a team runs on an LLM API. Shares are fractions from 0 to 1. */
export const lineSchema = z.object({
  modelId: z.string().max(80).refine(isModelId, "Pick a model from the list"),
  requestsPerMonth: z.number().int("Use a whole number").min(1, "Enter at least 1 request").max(10_000_000_000),
  inputTokens: z.number().int("Use a whole number").min(1, "Enter at least 1 token").max(1_000_000),
  outputTokens: z.number().int("Use a whole number").min(0).max(400_000),
  task: z.enum(TASK_IDS),
  quality: z.enum(QUALITY_IDS),
  prefixShare: z.number().min(0).max(1),
  deferrableShare: z.number().min(0).max(1),
  alreadyCached: z.boolean(),
  alreadyBatched: z.boolean(),
});
export type Line = z.infer<typeof lineSchema>;

export const workloadSchema = z.object({
  lines: z.array(lineSchema).min(1, "Add at least one line").max(10),
  /** Providers the team cannot use, e.g. for data-residency reasons. */
  excluded: z.array(z.enum(PROVIDER_IDS as [ProviderId, ...ProviderId[]])).max(PROVIDER_IDS.length),
});
export type Workload = z.infer<typeof workloadSchema>;

export const DEFAULT_LINE: Line = {
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 40_000,
  inputTokens: 3_000,
  outputTokens: 400,
  task: "chat",
  quality: "good",
  prefixShare: 0.6,
  deferrableShare: 0,
  alreadyCached: false,
  alreadyBatched: false,
};
