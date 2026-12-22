import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { LLM_DAILY_CAP_USD, PER_IP_PER_HOUR, reserveLlmSpend, withinIpLimit } from "@/lib/server/limits";
import { readWorkload, WORST_CASE_CALL_USD } from "@/lib/server/llm";
import { createReport, REPORT_ID } from "@/lib/server/reports";
import { memoryStore } from "@/lib/server/store";
import { DEFAULT_LINE, workloadSchema } from "@/lib/workload";

const reply = (content: string, status = 200) =>
  (async () => Response.json({ choices: [{ message: { content } }] }, { status })) as typeof fetch;

describe("LLM spend cap", () => {
  it("stops calls before the day's worst-case spend passes the cap", async () => {
    const store = memoryStore();
    let calls = 0;
    while (await reserveLlmSpend(store, WORST_CASE_CALL_USD)) calls++;
    expect(calls).toBeGreaterThan(100);
    expect(calls * WORST_CASE_CALL_USD).toBeLessThanOrEqual(LLM_DAILY_CAP_USD);
    expect(LLM_DAILY_CAP_USD).toBeLessThan(5);
  });
});

describe("IP limit", () => {
  it("blocks one address without affecting another", async () => {
    const store = memoryStore();
    const a = new Headers({ "x-real-ip": "1.1.1.1" });
    const b = new Headers({ "x-real-ip": "2.2.2.2" });
    for (let i = 0; i < PER_IP_PER_HOUR.intake; i++) expect(await withinIpLimit(store, "intake", a)).toBe(true);
    expect(await withinIpLimit(store, "intake", a)).toBe(false);
    expect(await withinIpLimit(store, "intake", b)).toBe(true);
  });
});

describe("readWorkload", () => {
  it("rejects when the provider fails or returns invalid data, so the form takes over", async () => {
    await expect(readWorkload("support bot, 40k chats", "key", reply("{}", 500))).rejects.toThrow();
    await expect(readWorkload("support bot, 40k chats", "key", reply("not json"))).rejects.toThrow();
  });
});

describe("public reports", () => {
  it("drops anything that is not models, volumes or shares, such as an email", async () => {
    const workload = workloadSchema.parse({
      lines: [{ ...DEFAULT_LINE, email: "a@b.com", label: "Acme bot" }],
      excluded: [],
      company: "Acme",
    });
    const report = await createReport(memoryStore(), workload);
    expect(report.id).toMatch(REPORT_ID);
    expect(JSON.stringify(report)).not.toMatch(/acme|a@b\.com/i);
  });
});
