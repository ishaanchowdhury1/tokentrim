import { describe, expect, it } from "vitest";
import { getModel, MODELS, PROVIDER_IDS } from "@/lib/catalog";
import { cacheHitRate, monthlyCost } from "@/lib/cost";
import { LEVERS, optimise, optimiseLine } from "@/lib/optimise";
import { REQUIRED_TIER, tierFor } from "@/lib/tiers";
import { DEFAULT_LINE, QUALITY_IDS, TASK_IDS, type Line } from "@/lib/workload";

const line = (over: Partial<Line> = {}): Line => ({ ...DEFAULT_LINE, ...over });
const setup = (id: string, over = {}) => ({ model: getModel(id), batch: false, cache: false, ...over });

describe("monthlyCost", () => {
  it("matches a hand-calculated list-price bill", () => {
    // 100k x (2,000 in x $2/M + 500 out x $10/M) = 100k x $0.009
    const l = line({ requestsPerMonth: 100_000, inputTokens: 2_000, outputTokens: 500 });
    expect(monthlyCost(l, setup("gpt-6.2-sol")).total).toBeCloseTo(900, 6);
  });

  it("matches a hand-calculated bill with caching, including cache writes", () => {
    const l = line({ requestsPerMonth: 1_000_000, inputTokens: 4_000, outputTokens: 0, prefixShare: 0.5 });
    // Hit rate is capped at 95%: 2,000 x (0.95 x $0.10 + 0.05 x $2.50)/M + 2,000 x $2/M
    expect(monthlyCost(l, setup("gpt-6.2-sol", { cache: true })).total).toBeCloseTo(4_440, 4);
  });

  it("halves only the share of traffic that can wait", () => {
    const l = line({ deferrableShare: 0.4, prefixShare: 0 });
    const full = monthlyCost(l, setup("claude-opus-5-6")).total;
    expect(monthlyCost(l, setup("claude-opus-5-6", { batch: true })).total).toBeCloseTo(full * 0.8, 6);
  });

  it("does not cache prefixes under 1,024 tokens", () => {
    const l = line({ inputTokens: 1_000, prefixShare: 1 });
    expect(monthlyCost(l, setup("gpt-6.2-sol", { cache: true }))).toEqual(monthlyCost(l, setup("gpt-6.2-sol")));
  });

  it("gives quiet workloads a low cache hit rate", () => {
    expect(cacheHitRate(500)).toBeLessThan(0.1);
    expect(cacheHitRate(1_000_000)).toBe(0.95);
  });

  it("uses long-context rates above the provider's threshold", () => {
    const l = line({ requestsPerMonth: 1_000, inputTokens: 200_000, outputTokens: 0 });
    expect(monthlyCost(l, setup("claude-haiku-5-5")).total).toBeCloseTo(100, 6);
  });
});

describe("optimiseLine", () => {
  const grid: Line[] = MODELS.flatMap((m) =>
    TASK_IDS.flatMap((task) =>
      QUALITY_IDS.flatMap((quality) =>
        [0, 0.8].flatMap((prefixShare) =>
          [0, 1].flatMap((deferrableShare) =>
            [false, true].map((already) =>
              line({
                modelId: m.id, task, quality, prefixShare, deferrableShare,
                alreadyCached: already, alreadyBatched: already,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  it("never double-counts: lever savings add up exactly to the total, across every combination", () => {
    for (const l of grid) {
      const r = optimiseLine(l);
      const levers = LEVERS.reduce((total, k) => total + r.savings[k], 0);
      expect(levers).toBeCloseTo(r.current - r.optimised, 6);
    }
  });

  it("credits caching at the new model's rate, not the replaced model's", () => {
    const l = line({ modelId: "claude-opus-5-6", quality: "cheapest", inputTokens: 10_000, prefixShare: 0.9 });
    const r = optimiseLine(l);
    const old = getModel(l.modelId);
    const cachingOnOldModel =
      monthlyCost(l, { model: old, batch: false, cache: false }).total -
      monthlyCost(l, { model: old, batch: false, cache: true }).total;
    expect(r.recommendedModelId).not.toBe(l.modelId);
    expect(r.savings.caching).toBeGreaterThan(0);
    expect(r.savings.caching).toBeLessThan(cachingOnOldModel / 10);
  });

  it("never shows a negative lever or a higher bill", () => {
    for (const l of grid) {
      const r = optimiseLine(l);
      for (const k of LEVERS) expect(r.savings[k]).toBeGreaterThanOrEqual(-1e-9);
      expect(r.optimised).toBeLessThanOrEqual(r.current + 1e-9);
    }
  });

  it("only moves to a rated, non-preview model that meets the quality bar", () => {
    for (const l of grid) {
      const r = optimiseLine(l);
      if (r.recommendedModelId === l.modelId) continue;
      const model = getModel(r.recommendedModelId);
      expect(model.preview ?? false).toBe(false);
      expect(model.legacy ?? false).toBe(false);
      expect(tierFor(model, l.task)).toBeGreaterThanOrEqual(REQUIRED_TIER[l.quality]);
    }
  });

  it("does not route traffic away when quality must stay frontier, and reports it as a what-if", () => {
    const r = optimiseLine(line({ modelId: "claude-opus-5-6", quality: "frontier" }));
    expect(r.route).toBeNull();
    expect(r.savings.routing).toBe(0);
    expect(r.routingWhatIf?.monthly).toBeGreaterThan(0);
  });

  it("prefers the current provider when two models cost the same", () => {
    // GPT-6 Luna and Claude Haiku 5.5 have identical prices.
    const l = { quality: "cheapest", task: "classification", prefixShare: 0 } as const;
    expect(optimiseLine(line({ ...l, modelId: "claude-opus-5-6" })).recommendedModelId).toBe("claude-haiku-5-5");
    expect(optimiseLine(line({ ...l, modelId: "gpt-6.3-astra" })).recommendedModelId).toBe("gpt-6-luna");
  });

  it("respects excluded providers", () => {
    const only = PROVIDER_IDS.filter((p) => p !== "openai");
    for (const l of grid.filter((g) => getModel(g.modelId).provider === "openai")) {
      const r = optimiseLine(l, only);
      expect(getModel(r.recommendedModelId).provider).toBe("openai");
      if (r.route) expect(getModel(r.route.modelId).provider).toBe("openai");
    }
  });
});

describe("optimise", () => {
  it("says so when a setup is already efficient", () => {
    const l = line({ modelId: "claude-haiku-5-5", quality: "cheapest", alreadyCached: true, requestsPerMonth: 5_000 });
    const r = optimise({ lines: [l], excluded: [] });
    expect(r.verdict).toBe("efficient");
    expect(r.monthlySavings).toBeCloseTo(0, 6);
  });

  it("keeps Meterline's discount out of the headline and off batch-priced traffic", () => {
    const l = line({ modelId: "claude-opus-5-6", quality: "frontier", deferrableShare: 1, prefixShare: 0 });
    const r = optimise({ lines: [l], excluded: [] });
    expect(r.committedExtra).toBe(0);
    expect(r.current - r.optimised).toBeCloseTo(r.monthlySavings, 6);
  });
});
