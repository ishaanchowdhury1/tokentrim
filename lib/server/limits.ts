import "server-only";
import { createHash } from "node:crypto";
import type { Store } from "./store";

const HOUR = 3600;

/** Requests allowed per visitor per hour. */
export const PER_IP_PER_HOUR = { intake: 10, reports: 30, leads: 10 } as const;

/**
 * Hard ceiling on LLM spend per UTC day, below the brief's $5 limit. Each call
 * reserves its worst-case cost first and nothing is refunded, so real spend is
 * always lower than the counter.
 */
export const LLM_DAILY_CAP_USD = 2;

export function clientIp(headers: Headers): string {
  // Vercel sets x-real-ip itself; the first x-forwarded-for entry can be forged elsewhere.
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export function withinIpLimit(store: Store, route: keyof typeof PER_IP_PER_HOUR, headers: Headers): Promise<boolean> {
  const who = createHash("sha256").update(clientIp(headers)).digest("hex").slice(0, 24);
  return store.takeQuota(`ip:${route}:${who}`, 1, PER_IP_PER_HOUR[route], HOUR);
}

export function reserveLlmSpend(store: Store, usd: number, now = new Date()): Promise<boolean> {
  return store.takeQuota(`llm:${now.toISOString().slice(0, 10)}`, usd, LLM_DAILY_CAP_USD, 25 * HOUR);
}
