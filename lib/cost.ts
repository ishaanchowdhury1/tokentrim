import type { Model, Rates } from "./catalog";
import { tokenCost } from "./money";
import type { Line } from "./workload";

/** Providers ignore cache markers on short prefixes; 1,024 tokens is our floor for all of them. */
export const MIN_CACHEABLE_TOKENS = 1024;
/** Five-minute windows in an average (730-hour) month. */
const CACHE_WINDOWS_PER_MONTH = 730 * 12;
export const MAX_HIT_RATE = 0.95;

/**
 * Chance that another request arrived in the previous five minutes and left the
 * prefix warm, assuming steady (Poisson) traffic. Quiet workloads get few hits,
 * so caching is not oversold to them.
 */
export function cacheHitRate(requestsPerMonth: number): number {
  return Math.min(MAX_HIT_RATE, 1 - Math.exp(-requestsPerMonth / CACHE_WINDOWS_PER_MONTH));
}

export function ratesFor(model: Model, inputTokens: number): Rates {
  return model.longContext && inputTokens > model.longContext.above ? model.longContext : model;
}

export interface Setup {
  model: Model;
  /** Easy requests sent to a smaller model. */
  route?: { model: Model; share: number };
  batch: boolean;
  cache: boolean;
}

export interface Cost {
  total: number;
  /** The part billed at real-time rates. */
  realtime: number;
}

function costOnModel(line: Line, model: Model, requests: number, batch: boolean, cache: boolean): Cost {
  const rates = ratesFor(model, line.inputTokens);
  const output = tokenCost(line.outputTokens, rates.output);
  const plain = tokenCost(line.inputTokens, rates.input) + output;

  const batched = batch && model.batchFactor !== null ? requests * line.deferrableShare : 0;
  const live = requests - batched;

  let perLiveRequest = plain;
  const prefix = line.inputTokens * line.prefixShare;
  if (cache && rates.cacheRead !== null && prefix >= MIN_CACHEABLE_TOKENS) {
    const hit = cacheHitRate(live);
    const prefixCost = tokenCost(prefix, hit * rates.cacheRead + (1 - hit) * rates.cacheWrite);
    const cached = prefixCost + tokenCost(line.inputTokens - prefix, rates.input) + output;
    perLiveRequest = Math.min(plain, cached);
  }

  const realtime = live * perLiveRequest;
  // Cache hits inside batch jobs are best-effort, so none are counted there.
  return { realtime, total: realtime + batched * plain * (model.batchFactor ?? 1) };
}

/** Monthly cost of a line under one concrete setup. Every saving is a difference of two calls to this. */
export function monthlyCost(line: Line, setup: Setup): Cost {
  const share = setup.route?.share ?? 0;
  const main = costOnModel(line, setup.model, line.requestsPerMonth * (1 - share), setup.batch, setup.cache);
  if (!setup.route) return main;
  const small = costOnModel(line, setup.route.model, line.requestsPerMonth * share, setup.batch, setup.cache);
  return { total: main.total + small.total, realtime: main.realtime + small.realtime };
}
