import { z } from "zod";
import { MAX_DESCRIPTION } from "@/lib/intake";
import { problem, readJson } from "@/lib/server/http";
import { reserveLlmSpend, withinIpLimit } from "@/lib/server/limits";
import { readWorkload, WORST_CASE_CALL_USD } from "@/lib/server/llm";
import { getStore } from "@/lib/server/store";

export const maxDuration = 20;

const bodySchema = z.object({
  description: z
    .string()
    .trim()
    .min(15, "Add a little more detail, such as the model and monthly volume.")
    .max(MAX_DESCRIPTION, `Keep the description under ${MAX_DESCRIPTION} characters.`),
});

export async function POST(request: Request) {
  const body = await readJson(request, bodySchema);
  if (!body.ok) return body.response;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return problem(503, "Reading descriptions is switched off right now. Fill in the form below instead.");

  try {
    // Limits come first and fail closed: if the store is down, the LLM is not called.
    const store = getStore();
    if (!(await withinIpLimit(store, "intake", request.headers))) {
      return problem(429, "You have used this 10 times in an hour. Fill in the form below, or try again later.");
    }
    if (!(await reserveLlmSpend(store, WORST_CASE_CALL_USD))) {
      return problem(503, "Today's limit for reading descriptions is used up. Fill in the form below instead.");
    }
    return Response.json({ lines: await readWorkload(body.data.description, apiKey) });
  } catch (error) {
    // The description itself is never logged.
    console.error("intake failed:", error instanceof Error ? error.name : "unknown");
    return problem(502, "We could not read that description. Fill in the form below, or reword it and try again.");
  }
}
