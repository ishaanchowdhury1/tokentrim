import "server-only";
import type { Result } from "../optimise";
import type { Workload } from "../workload";
import type { Lead } from "../lead";

export interface Report {
  id: string;
  workload: Workload;
  /** Stored with the prices of the day, so a shared link never changes under the reader. */
  result: Result;
}

export interface Store {
  saveReport(report: Report): Promise<void>;
  getReport(id: string): Promise<Report | null>;
  saveLead(reportId: string, lead: Lead): Promise<void>;
  /** Uses `amount` of a quota and returns whether it was within the limit. */
  takeQuota(key: string, amount: number, limit: number, ttlSeconds: number): Promise<boolean>;
}

function supabaseStore(url: string, secret: string): Store {
  async function call(path: string, init: RequestInit = {}): Promise<Response> {
    const response = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: secret,
        // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys must not.
        ...(secret.startsWith("sb_") ? {} : { Authorization: `Bearer ${secret}` }),
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`Supabase ${path.split("?")[0]} failed with ${response.status}`);
    return response;
  }
  const insert = (table: string, row: object) => call(table, { method: "POST", body: JSON.stringify(row) });

  return {
    async saveReport(report) {
      await insert("reports", report);
    },
    async getReport(id) {
      const response = await call(`reports?id=eq.${encodeURIComponent(id)}&select=id,workload,result`);
      const rows = (await response.json()) as Report[];
      return rows[0] ?? null;
    },
    async saveLead(reportId, lead) {
      await insert("leads", {
        report_id: reportId,
        kind: lead.kind,
        email: lead.email,
        company: lead.company || null,
        role: lead.role || null,
        spend_band: lead.spendBand || null,
      });
    },
    async takeQuota(key, amount, limit, ttlSeconds) {
      const response = await call("rpc/take_quota", {
        method: "POST",
        body: JSON.stringify({ p_key: key, p_amount: amount, p_limit: limit, p_ttl_seconds: ttlSeconds }),
      });
      return (await response.json()) === true;
    },
  };
}

/** For local development and tests only: everything is lost on restart. */
export function memoryStore(): Store {
  const reports = new Map<string, Report>();
  const counters = new Map<string, { used: number; expires: number }>();
  return {
    async saveReport(report) {
      reports.set(report.id, report);
    },
    async getReport(id) {
      return reports.get(id) ?? null;
    },
    async saveLead() {},
    async takeQuota(key, amount, limit, ttlSeconds) {
      const now = Date.now();
      const entry = counters.get(key);
      const live = entry && entry.expires > now ? entry : { used: 0, expires: now + ttlSeconds * 1000 };
      if (live.used + amount > limit) return false;
      counters.set(key, { ...live, used: live.used + amount });
      return true;
    },
  };
}

const globalStore = globalThis as typeof globalThis & { __tokentrimStore?: Store };

export function getStore(): Store {
  if (globalStore.__tokentrimStore) return globalStore.__tokentrimStore;
  const { SUPABASE_URL, SUPABASE_SECRET_KEY, ALLOW_MEMORY_STORE, NODE_ENV } = process.env;
  if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
    globalStore.__tokentrimStore = supabaseStore(SUPABASE_URL.replace(/\/+$/, ""), SUPABASE_SECRET_KEY);
  } else if (NODE_ENV !== "production" || ALLOW_MEMORY_STORE === "1") {
    globalStore.__tokentrimStore = memoryStore();
  } else {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set");
  }
  return globalStore.__tokentrimStore;
}
