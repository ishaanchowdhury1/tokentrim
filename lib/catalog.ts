/**
 * Every price the engine uses, in USD per 1M tokens, plus the benchmark scores
 * that quality tiers are derived from. PRICING_SOURCES.md and MODEL_TIERS.md are
 * generated from this file (`npm run docs`), and a test fails if they drift.
 */
export const PRICES_CHECKED_ON = "2026-12-22";

export const PROVIDERS = {
  openai: { name: "OpenAI", pricingUrl: "https://developers.openai.com/api/docs/pricing" },
  anthropic: { name: "Anthropic", pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  google: { name: "Google Gemini", pricingUrl: "https://aistudio.google.com/docs/pricing" },
  mistral: { name: "Mistral", pricingUrl: "https://docs.mistral.ai/inference/pricing.md" },
  deepseek: { name: "DeepSeek", pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing.md" },
  groq: { name: "Groq (open-weight)", pricingUrl: "https://console.groq.com/docs/models.md" },
} as const;
export type ProviderId = keyof typeof PROVIDERS;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];

export interface Rates {
  input: number;
  output: number;
  /** null when the provider lists no cached-input price. */
  cacheRead: number | null;
  /** Price of the request that fills the cache. Equal to `input` when writes carry no surcharge. */
  cacheWrite: number;
}

export interface Scores {
  /** Artificial Analysis Intelligence Index. */
  general?: number;
  /** LiveBench Coding, %. */
  coding?: number;
  /** Terminal-Bench 4.1, shared agent, %. */
  agentic?: number;
}

export interface Model extends Rates {
  id: string;
  provider: ProviderId;
  name: string;
  /** Rates that replace the base ones when a request's input exceeds `above` tokens. */
  longContext?: Rates & { above: number };
  /** Largest input accepted, where it is small enough to rule a model out. */
  maxInput?: number;
  /** Multiplier for work that can wait 24h; null when there is no such discount. */
  batchFactor: number | null;
  scores: Scores;
  /** Provider labels it a preview: shown as an option, never the pick. */
  preview?: boolean;
  /** Older model people still run: can be "current", never recommended. */
  legacy?: boolean;
  pricingUrl?: string;
  note?: string;
}

const openai = (
  id: string, name: string, input: number, output: number, cacheRead: number, scores: Scores,
): Model => ({
  id, name, provider: "openai", input, output, cacheRead, cacheWrite: input * 1.25, batchFactor: 0.5, scores,
  longContext: {
    above: 272_000, input: input * 2, output: output * 1.5, cacheRead: cacheRead * 2, cacheWrite: input * 2.5,
  },
});

const openaiLegacy = (id: string, name: string, input: number, output: number, cacheRead: number): Model => ({
  id, name, provider: "openai", input, output, cacheRead, cacheWrite: input, batchFactor: 0.5, scores: {}, legacy: true,
  pricingUrl: `https://developers.openai.com/api/docs/models/${id}`,
});

const anthropic = (
  id: string, name: string, input: number, output: number, cacheRead: number, scores: Scores, legacy?: true,
): Model => ({
  id, name, provider: "anthropic", input, output, cacheRead, cacheWrite: input * 1.25, batchFactor: 0.5, scores, legacy,
});

const google4 = (id: string, name: string, input: number, output: number, cacheRead: number, scores: Scores): Model => ({
  id, name, provider: "google", input, output, cacheRead, cacheWrite: input * 1.25, batchFactor: 0.5, scores,
  note: "Cache writes are priced at 1.25x input, which Google starts charging on 12 January 2027. Until then they cost 1x.",
});

/**
 * DeepSeek charges double in peak hours: 01:00-04:00 and 06:00-10:00 UTC on
 * weekdays, i.e. 35 of 168 hours. We assume traffic is spread evenly over the
 * week. Work that can wait is scheduled off-peak, which is DeepSeek's
 * equivalent of a batch discount.
 */
const PEAK_BLEND = 1 + 35 / 168;
const deepseek = (id: string, name: string, offPeak: { hit: number; miss: number; out: number }, scores: Scores): Model => ({
  id, name, provider: "deepseek",
  input: offPeak.miss * PEAK_BLEND,
  output: offPeak.out * PEAK_BLEND,
  cacheRead: offPeak.hit * PEAK_BLEND,
  cacheWrite: offPeak.miss * PEAK_BLEND,
  batchFactor: 1 / PEAK_BLEND,
  scores,
  note: `Off-peak list price: input $${offPeak.miss}, output $${offPeak.out}, cache hit $${offPeak.hit}; peak is double. We use the average over a week of even traffic. No batch API, so work that can wait is priced off-peak.`,
});

const groq = (id: string, name: string, input: number, output: number, cached: boolean, scores: Scores): Model => ({
  id, name, provider: "groq", input, output, cacheRead: cached ? input / 2 : null, cacheWrite: input,
  batchFactor: 0.5, maxInput: 131_072, scores,
});

const mistral = (
  id: string, name: string, input: number, output: number, cacheRead: number | null, scores: Scores, preview?: true,
): Model => ({
  id, name, provider: "mistral", input, output, cacheRead, cacheWrite: input, batchFactor: 0.5, scores, preview,
});

export const MODELS: readonly Model[] = [
  openai("gpt-6.3-astra", "GPT-6.3 Astra", 8, 40, 0.4, { general: 61, coding: 88.6, agentic: 66.7 }),
  openai("gpt-6.2-sol", "GPT-6.2 Sol", 2, 10, 0.1, { general: 54, coding: 77.8, agentic: 60.1 }),
  openai("gpt-6.1-terra", "GPT-6.1 Terra", 1, 5, 0.05, { general: 47, coding: 77.7, agentic: 56.6 }),
  openai("gpt-6-luna", "GPT-6 Luna", 0.1, 0.5, 0.01, { general: 24, coding: 58.1, agentic: 12.6 }),
  openaiLegacy("gpt-5.5", "GPT-5.5", 5, 30, 0.5),
  openaiLegacy("gpt-5.4", "GPT-5.4", 2.5, 15, 0.25),
  openaiLegacy("gpt-4.1", "GPT-4.1", 2, 8, 0.5),
  openaiLegacy("gpt-4.1-mini", "GPT-4.1 mini", 0.4, 1.6, 0.1),

  anthropic("claude-fable-5-2", "Claude Fable 5.2", 8, 40, 0.2, { general: 62, coding: 79.2, agentic: 61.6 }),
  anthropic("claude-opus-5-6", "Claude Opus 5.6", 4, 20, 0.2, { general: 65, agentic: 73.2 }),
  anthropic("claude-sonnet-5-6", "Claude Sonnet 5.6", 2, 10, 0.1, { general: 59, agentic: 62.6 }),
  {
    ...anthropic("claude-haiku-5-5", "Claude Haiku 5.5", 0.1, 0.5, 0.01, { general: 34, coding: 68.8, agentic: 33.3 }),
    longContext: { above: 100_000, input: 0.5, output: 2.5, cacheRead: 0.05, cacheWrite: 0.625 },
  },
  anthropic("claude-opus-5", "Claude Opus 5", 5, 25, 0.5, {}, true),
  anthropic("claude-sonnet-4-6", "Claude Sonnet 4.6", 3, 15, 0.3, {}, true),
  anthropic("claude-haiku-4-5", "Claude Haiku 4.5", 1, 5, 0.1, {}, true),

  google4("gemini-4-carbon", "Gemini 4 Carbon", 4, 20, 0.2, { coding: 83.3, agentic: 66.2 }),
  google4("gemini-4-neon", "Gemini 4 Neon", 3, 15, 0.15, { general: 59, coding: 79, agentic: 65.2 }),
  google4("gemini-4-hydrogen", "Gemini 4 Hydrogen", 1.5, 7.5, 0.075, { general: 50, coding: 68.6, agentic: 56.1 }),
  {
    id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite",
    input: 0.3, output: 2.5, cacheRead: 0.03, cacheWrite: 0.3, batchFactor: 0.5, scores: {},
    note: "Explicit cache storage ($1.00 per 1M tokens per hour) is not modelled.",
  },

  mistral("mistral-large-4-0", "Mistral Large 4", 0.7, 2.1, 0.07, { general: 24, coding: 56, agentic: 24.7 }, true),
  mistral("mistral-5-flash", "Mistral 5 Flash", 0.21, 0.6, 0.025, { general: 37, coding: 66.3, agentic: 44.4 }, true),
  mistral("mistral-5-nano", "Mistral 5 Nano", 0.105, 0.3, 0.0125, { general: 33, coding: 61.5, agentic: 32.8 }, true),
  mistral("ministral-3-3b-25-12", "Ministral 3 3B", 0.1, 0.1, null, {}),

  deepseek("deepseek-v4-pro", "DeepSeek V4 Pro", { hit: 0.022, miss: 0.66, out: 1.98 }, { agentic: 14.1 }),
  deepseek("deepseek-flash", "DeepSeek V4.1 Flash", { hit: 0.003, miss: 0.15, out: 0.6 }, { general: 38, coding: 67.3, agentic: 52.5 }),

  { ...groq("qwen/qwen3.8-27b", "Qwen3.8 27B on Groq", 0.8, 4, false, { agentic: 5.6 }), preview: true },
  groq("openai/gpt-oss-120b", "gpt-oss-120b on Groq", 0.33, 0.71, true, {}),
  groq("openai/gpt-oss-20b", "gpt-oss-20b on Groq", 0.17, 0.36, true, {}),
];

const byId = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): Model {
  const model = byId.get(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
export const isModelId = (id: string): boolean => byId.has(id);
