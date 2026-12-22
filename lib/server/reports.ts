import "server-only";
import { randomBytes } from "node:crypto";
import { optimise } from "../optimise";
import type { Workload } from "../workload";
import type { Report, Store } from "./store";

export const REPORT_ID = /^[A-Za-z0-9_-]{12}$/;

/** Saves a report. The result is recomputed here, so a client cannot publish invented savings. */
export async function createReport(store: Store, workload: Workload): Promise<Report> {
  const report: Report = { id: randomBytes(9).toString("base64url"), workload, result: optimise(workload) };
  await store.saveReport(report);
  return report;
}

export function siteUrl(): string {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (SITE_URL) return SITE_URL.replace(/\/+$/, "");
  return VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";
}
