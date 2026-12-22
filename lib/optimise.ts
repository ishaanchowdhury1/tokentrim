import { getModel, MODELS, PRICES_CHECKED_ON, PROVIDERS, type Model, type ProviderId } from "./catalog";
import { monthlyCost, type Setup } from "./cost";
import { REQUIRED_TIER, tierFor, type Tier } from "./tiers";
import type { Line, Task, Workload } from "./workload";

/** Moving models means re-testing prompts, so smaller gains are not worth recommending. */
export const MIN_SWITCH_SAVING = 0.1;
/** Running a router is extra work too, but a smaller step once a model has been chosen. */
export const MIN_ROUTING_SAVING = 0.05;
export const METERLINE_DISCOUNT = 0.2;

/** Share of requests assumed easy enough for a basic-tier model. Our judgment; see ARCHITECTURE.md. */
export const EASY_SHARE: Record<Task, number> = {
  chat: 0.4, classification: 0.6, summarisation: 0.5, code: 0.3, rag: 0.4, agentic: 0.2,
};

export const LEVERS = ["downgrade", "routing", "batch", "caching"] as const;
export type Lever = (typeof LEVERS)[number];
export type LeverSavings = Record<Lever, number>;

export interface Option {
  modelId: string;
  monthly: number;
  tier: Tier;
  tradeOff: string;
}

export interface LineResult {
  line: Line;
  current: number;
  optimised: number;
  recommendedModelId: string;
  route: { modelId: string; share: number } | null;
  savings: LeverSavings;
  committedExtra: number;
  reason: string;
  options: Option[];
  /** Extra monthly saving if a "must stay frontier" team allowed routing. Never part of the totals. */
  routingWhatIf: { modelId: string; share: number; monthly: number } | null;
}

export type Verdict = "efficient" | "some" | "high";

export interface Result {
  current: number;
  optimised: number;
  monthlySavings: number;
  annualSavings: number;
  savings: LeverSavings;
  committedExtra: number;
  verdict: Verdict;
  lines: LineResult[];
  pricesCheckedOn: string;
}

interface Plan {
  setup: Setup;
  cost: number;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** The cheapest way to run a line on a fixed model (and optional route), trying batch on and off. */
function bestPlan(line: Line, model: Model, route?: Setup["route"]): Plan {
  const batchChoices = line.alreadyBatched ? [true] : [false, true];
  return batchChoices
    .map((batch): Plan => {
      const setup: Setup = { model, route, batch, cache: true };
      return { setup, cost: monthlyCost(line, setup).total };
    })
    .reduce((best, plan) => (plan.cost < best.cost ? plan : best));
}

function eligible(line: Line, minTier: number, excluded: readonly ProviderId[]): Model[] {
  return MODELS.filter(
    (m) =>
      !m.legacy &&
      !excluded.includes(m.provider) &&
      (tierFor(m, line.task) ?? -1) >= minTier &&
      line.inputTokens <= (m.maxInput ?? Infinity),
  );
}

function cheapest(line: Line, models: Model[]): Plan | null {
  const plans = models.filter((m) => !m.preview).map((m) => bestPlan(line, m));
  const now = getModel(line.modelId).provider;
  // At equal cost, staying with the current provider is less work, then more quality is better.
  const rank = ({ setup: { model } }: Plan) => (model.provider === now ? 10 : 0) + (tierFor(model, line.task) ?? 0);
  const isTie = (a: Plan, b: Plan) => Math.abs(a.cost - b.cost) < 0.005;
  return plans.reduce<Plan | null>((best, plan) => {
    if (!best) return plan;
    if (isTie(best, plan)) return rank(plan) > rank(best) ? plan : best;
    return plan.cost < best.cost ? plan : best;
  }, null);
}

const setupAsIs = (line: Line): Setup => ({
  model: getModel(line.modelId),
  batch: line.alreadyBatched,
  cache: line.alreadyCached,
});

/** Models that beat `limit` before any other lever is pulled, so no step can show a loss that a later one hides. */
const cheaperAsIs = (line: Line, models: Model[], limit: number): Model[] =>
  models.filter((m) => monthlyCost(line, { ...setupAsIs(line), model: m }).total < limit);

function withRouting(line: Line, base: Plan, excluded: readonly ProviderId[]): Plan {
  const mainAsIs = monthlyCost(line, { ...setupAsIs(line), model: base.setup.model }).total;
  const small = cheapest(line, cheaperAsIs(line, eligible(line, 1, excluded), mainAsIs));
  if (!small) return base;
  const routed = bestPlan(line, base.setup.model, { model: small.setup.model, share: EASY_SHARE[line.task] });
  return routed.cost <= base.cost * (1 - MIN_ROUTING_SAVING) ? routed : base;
}

function choosePlan(line: Line, excluded: readonly ProviderId[]): Plan {
  const currentCost = monthlyCost(line, setupAsIs(line)).total;
  const stay = bestPlan(line, getModel(line.modelId));
  const candidates = cheaperAsIs(line, eligible(line, REQUIRED_TIER[line.quality], excluded), currentCost);
  const move = cheapest(line, candidates);
  const plan = move && stay.cost - move.cost >= currentCost * MIN_SWITCH_SAVING ? move : stay;

  return line.quality === "good" ? withRouting(line, plan, excluded) : plan;
}

/**
 * Applies the levers one at a time and records what each adds to the last:
 * model, then routing, then batch, then caching. Because each saving is the
 * drop between neighbouring steps, they always add up to the total.
 */
function attribute(line: Line, plan: Setup): { current: number; savings: LeverSavings; final: ReturnType<typeof monthlyCost> } {
  const asIs = setupAsIs(line);
  const steps: Setup[] = [
    asIs,
    { ...asIs, model: plan.model },
    { ...asIs, model: plan.model, route: plan.route },
    { ...asIs, model: plan.model, route: plan.route, batch: plan.batch },
    plan,
  ];
  const costs = steps.map((s) => monthlyCost(line, s));
  const drop = (i: number) => costs[i - 1].total - costs[i].total;
  return {
    current: costs[0].total,
    savings: { downgrade: drop(1), routing: drop(2), batch: drop(3), caching: drop(4) },
    final: costs[4],
  };
}

function explain(line: Line, plan: Setup, savings: LeverSavings): string {
  const current = getModel(line.modelId);
  const parts: string[] = [];
  if (plan.model.id !== current.id) {
    const need = { frontier: "frontier", good: "strong", cheapest: "basic" }[line.quality];
    parts.push(`${plan.model.name} meets the ${need} tier for this task at a lower price`);
  }
  if (plan.route) parts.push(`${plan.route.model.name} can take the easiest ${Math.round(plan.route.share * 100)}%`);
  if (savings.batch > 0) {
    parts.push(plan.model.provider === "deepseek" ? "work that can wait runs off-peak" : "work that can wait gets the batch rate");
  }
  if (savings.caching > 0) parts.push("the repeated prefix is billed at the cached rate");
  if (!parts.length) return `Keep ${current.name}: nothing that meets your quality bar is at least 10% cheaper.`;
  const text = parts.join("; ");
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

function tradeOff(model: Model, tier: Tier, line: Line): string {
  const current = getModel(line.modelId);
  const notes: string[] = [];
  if (model.id === current.id) notes.push("No migration needed");
  else if (model.provider === current.provider) notes.push("Same provider, so mostly a model-name change");
  else notes.push(`New provider: ${PROVIDERS[model.provider].name} account and prompt re-test`);
  if (model.preview) notes.push("still a preview, so not our pick");
  if (tier !== null && tier > REQUIRED_TIER[line.quality]) notes.push("more quality than you asked for");
  if (model.provider === "deepseek") notes.push("check your data-location rules");
  return `${notes.join("; ")}.`;
}

function topOptions(line: Line, plan: Setup, excluded: readonly ProviderId[]): Option[] {
  const models = new Set([plan.model, ...eligible(line, REQUIRED_TIER[line.quality], excluded)]);
  const ranked = [...models]
    .map((m) => {
      const tier = tierFor(m, line.task);
      return { modelId: m.id, monthly: bestPlan(line, m).cost, tier, tradeOff: tradeOff(m, tier, line) };
    })
    .sort((a, b) => a.monthly - b.monthly);
  const pick = ranked.filter((o) => o.modelId === plan.model.id);
  return [...pick, ...ranked.filter((o) => o.modelId !== plan.model.id)].slice(0, 3);
}

export function optimiseLine(line: Line, excluded: readonly ProviderId[] = []): LineResult {
  const plan = choosePlan(line, excluded);
  const { current, savings, final } = attribute(line, plan.setup);

  let routingWhatIf: LineResult["routingWhatIf"] = null;
  if (line.quality === "frontier") {
    const routed = withRouting(line, plan, excluded);
    if (routed.setup.route) {
      const { model, share } = routed.setup.route;
      routingWhatIf = { modelId: model.id, share, monthly: plan.cost - routed.cost };
    }
  }

  const route = plan.setup.route;
  return {
    line,
    current,
    optimised: final.total,
    recommendedModelId: plan.setup.model.id,
    route: route ? { modelId: route.model.id, share: route.share } : null,
    savings,
    // The discount is off list price, so it is not stacked on batch-priced traffic.
    committedExtra: final.realtime * METERLINE_DISCOUNT,
    reason: explain(line, plan.setup, savings),
    options: topOptions(line, plan.setup, excluded),
    routingWhatIf,
  };
}

export function optimise({ lines, excluded }: Workload): Result {
  const results = lines.map((line) => optimiseLine(line, excluded));
  const current = sum(results.map((r) => r.current));
  const optimised = sum(results.map((r) => r.optimised));
  const monthlySavings = current - optimised;
  return {
    current,
    optimised,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savings: Object.fromEntries(LEVERS.map((l) => [l, sum(results.map((r) => r.savings[l]))])) as LeverSavings,
    committedExtra: sum(results.map((r) => r.committedExtra)),
    verdict: monthlySavings > 1000 ? "high" : monthlySavings < 50 ? "efficient" : "some",
    lines: results,
    pricesCheckedOn: PRICES_CHECKED_ON,
  };
}
