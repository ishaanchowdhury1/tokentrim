import { useSyncExternalStore } from "react";
import { z } from "zod";
import { isModelId, PROVIDER_IDS, type ProviderId } from "./catalog";
import { INTAKE_FIELDS, type IntakeLine } from "./intake";
import { DEFAULT_LINE, lineSchema, QUALITY_IDS, TASK_IDS, type Line, type Workload } from "./workload";

/** A line while it is being typed: numbers stay strings so a field can be empty. */
const draftLineSchema = z.object({
  key: z.string(),
  modelId: z.string().refine(isModelId),
  requestsPerMonth: z.string(),
  inputTokens: z.string(),
  outputTokens: z.string(),
  task: z.enum(TASK_IDS),
  quality: z.enum(QUALITY_IDS),
  prefixPercent: z.number(),
  deferrablePercent: z.number(),
  alreadyCached: z.boolean(),
  alreadyBatched: z.boolean(),
  inferred: z.array(z.enum(INTAKE_FIELDS)),
});
export type DraftLine = z.infer<typeof draftLineSchema>;

const draftSchema = z.object({
  description: z.string(),
  lines: z.array(draftLineSchema).min(1).max(10),
  excluded: z.array(z.enum(PROVIDER_IDS as [ProviderId, ...ProviderId[]])),
  showResults: z.boolean(),
});
export type Draft = z.infer<typeof draftSchema>;

export function toDraftLine({ line, inferred }: IntakeLine, key: string): DraftLine {
  const { prefixShare, deferrableShare, requestsPerMonth, inputTokens, outputTokens, ...rest } = line;
  return {
    ...rest,
    key,
    inferred,
    requestsPerMonth: String(requestsPerMonth),
    inputTokens: String(inputTokens),
    outputTokens: String(outputTokens),
    prefixPercent: Math.round(prefixShare * 100),
    deferrablePercent: Math.round(deferrableShare * 100),
  };
}

const toNumber = (text: string) => (text.trim() === "" ? NaN : Number(text.replaceAll(",", "")));

export type LineErrors = Partial<Record<keyof Line, string>>;

export function checkLine(draft: DraftLine): { line: Line | null; errors: LineErrors } {
  const parsed = lineSchema.safeParse({
    ...draft,
    requestsPerMonth: toNumber(draft.requestsPerMonth),
    inputTokens: toNumber(draft.inputTokens),
    outputTokens: toNumber(draft.outputTokens),
    prefixShare: draft.prefixPercent / 100,
    deferrableShare: draft.deferrablePercent / 100,
  });
  if (parsed.success) return { line: parsed.data, errors: {} };
  const errors: LineErrors = {};
  for (const issue of parsed.error.issues) {
    errors[issue.path[0] as keyof Line] ??= issue.code === "invalid_type" ? "Enter a number" : issue.message;
  }
  return { line: null, errors };
}

export function toWorkload(draft: Draft): Workload | null {
  const lines = draft.lines.map((l) => checkLine(l).line);
  return lines.every((l) => l !== null) ? { lines, excluded: draft.excluded } : null;
}

export const newLine = (key: string): DraftLine => toDraftLine({ line: DEFAULT_LINE, inferred: [] }, key);

const EMPTY: Draft = { description: "", lines: [newLine("first")], excluded: [], showResults: false };
const STORAGE_KEY = "tokentrim-draft-v1";

let cached: Draft | null = null;
const listeners = new Set<() => void>();

function read(): Draft {
  if (cached) return cached;
  try {
    const saved = draftSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
    cached = saved.success ? saved.data : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

export function updateDraft(change: (draft: Draft) => Draft): void {
  cached = change(read());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  } catch {
    // Private mode or a full disk: the form still works, it just is not remembered.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** The form's state, kept in localStorage so it survives a reload. */
export const useDraft = (): Draft => useSyncExternalStore(subscribe, read, () => EMPTY);
