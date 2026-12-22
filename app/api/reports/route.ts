import { problem, readJson } from "@/lib/server/http";
import { withinIpLimit } from "@/lib/server/limits";
import { createReport } from "@/lib/server/reports";
import { getStore } from "@/lib/server/store";
import { workloadSchema } from "@/lib/workload";

export async function POST(request: Request) {
  const body = await readJson(request, workloadSchema);
  if (!body.ok) return body.response;
  try {
    const store = getStore();
    if (!(await withinIpLimit(store, "reports", request.headers))) {
      return problem(429, "Too many links created. Try again in an hour.");
    }
    const { id } = await createReport(store, body.data);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    console.error("report failed:", error instanceof Error ? error.message : "unknown");
    return problem(503, "The report could not be saved. Try again in a minute.");
  }
}
