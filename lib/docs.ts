/** Builds PRICING_SOURCES.md and MODEL_TIERS.md from the catalogue, so the docs cannot disagree with the engine. */
import { MODELS, PRICES_CHECKED_ON, PROVIDER_IDS, PROVIDERS, type Model } from "./catalog";
import { price } from "./format";
import { TIER_NAMES, tierFor } from "./tiers";
import { TASK_IDS, TASKS } from "./workload";

const EXTRA_SOURCES: Partial<Record<string, string[]>> = {
  mistral: ["Batch: 50% off list price — https://mistral.ai/cloud/inference/"],
  groq: [
    "Prompt caching: 50% off cached input on the gpt-oss models, no write fee, not combined with batch — https://console.groq.com/docs/prompt-caching",
    "Batch: 50% off — https://console.groq.com/docs/batch",
  ],
  google: ["Batch: 50% off, listed per model on the pricing page"],
  openai: [
    "Batch: 50% off, listed per model for the GPT-6 models. We assume the same 50% for the older GPT models",
    "Cache writes: 1.25x input (30-minute cache) for GPT-6 models",
  ],
  anthropic: ["Batch: 50% off, listed per model", "Cache writes: 1.25x input (5-minute cache)"],
  deepseek: ["No batch API is listed. Deferrable work is priced at the off-peak rate instead"],
};

function pricingEntry(model: Model): string[] {
  const url = model.pricingUrl ?? PROVIDERS[model.provider].pricingUrl;
  const source = `${url} — checked ${PRICES_CHECKED_ON}`;
  const lines = [`- ${model.name} (\`${model.id}\`): input ${price(model.input)} / output ${price(model.output)} per 1M tokens — ${source}`];
  lines.push(
    model.cacheRead === null
      ? "  - Prompt caching: no cached price listed, so no caching saving is shown"
      : `  - Prompt caching: write ${price(model.cacheWrite)} / read ${price(model.cacheRead)} per 1M tokens — ${source}`,
  );
  const long = model.longContext;
  if (long) lines.push(`  - Above ${long.above.toLocaleString("en-US")} input tokens: input ${price(long.input)} / output ${price(long.output)} per 1M tokens`);
  if (model.note) lines.push(`  - ${model.note}`);
  return lines;
}

export function pricingSources(): string {
  return [
    "# Pricing sources",
    "",
    "Generated from `lib/catalog.ts`, the file the cost engine reads. A test fails if this page is out of date.",
    "All prices are US dollars at standard (non-priority) list rates.",
    "",
    ...PROVIDER_IDS.flatMap((id) => [
      `## ${PROVIDERS[id].name}`,
      "",
      ...MODELS.filter((m) => m.provider === id).flatMap(pricingEntry),
      ...(EXTRA_SOURCES[id] ?? []).map((s) => `- ${s}`),
      "",
    ]),
  ].join("\n");
}

const score = (n: number | undefined, unit = "") => (n === undefined ? "–" : `${n}${unit}`);

export function tierTables(): string {
  const rated = MODELS.filter((m) => !m.legacy);
  return [
    "| Model | Intelligence Index [1] | LiveBench Coding [2] | Terminal-Bench 4.1 [2] |",
    "| --- | --- | --- | --- |",
    ...rated.map((m) => `| ${m.name}${m.preview ? " (preview)" : ""} | ${score(m.scores.general)} | ${score(m.scores.coding, "%")} | ${score(m.scores.agentic, "%")} |`),
    "",
    "### Resulting tiers",
    "",
    `| Model | ${TASK_IDS.map((t) => TASKS[t]).join(" | ")} |`,
    `| --- |${" --- |".repeat(TASK_IDS.length)}`,
    ...rated.map((m) => `| ${m.name} | ${TASK_IDS.map((t) => TIER_NAMES[String(tierFor(m, t))]).join(" | ")} |`),
  ].join("\n");
}
