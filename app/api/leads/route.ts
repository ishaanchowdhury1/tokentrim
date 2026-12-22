import { z } from "zod";
import { leadSchema } from "@/lib/lead";
import { sendReportEmail } from "@/lib/server/email";
import { problem, readJson } from "@/lib/server/http";
import { withinIpLimit } from "@/lib/server/limits";
import { createReport, REPORT_ID } from "@/lib/server/reports";
import { getStore } from "@/lib/server/store";
import { workloadSchema } from "@/lib/workload";

const bodySchema = z.object({
  lead: leadSchema,
  /** Hidden from people; bots tend to fill it. */
  website: z.string().max(200).optional(),
  /** An existing report, or a workload to save as a new one. */
  source: z.union([z.object({ reportId: z.string().regex(REPORT_ID) }), z.object({ workload: workloadSchema })]),
});

export async function POST(request: Request) {
  const body = await readJson(request, bodySchema);
  if (!body.ok) return body.response;
  const { lead, source, website } = body.data;
  if (website) return problem(422, "This form could not be sent.");
  try {
    const store = getStore();
    if (!(await withinIpLimit(store, "leads", request.headers))) {
      return problem(429, "Too many requests from this address. Try again in an hour.");
    }
    const report =
      "reportId" in source ? await store.getReport(source.reportId) : await createReport(store, source.workload);
    if (!report) return problem(404, "That report no longer exists.");
    await store.saveLead(report.id, lead);
    return Response.json({ id: report.id, emailed: await sendReportEmail(report, lead) }, { status: 201 });
  } catch (error) {
    console.error("lead failed:", error instanceof Error ? error.message : "unknown");
    return problem(503, "That could not be saved. Try again in a minute.");
  }
}
