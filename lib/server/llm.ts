import "server-only";
import { z } from "zod";
import { getModel } from "../catalog";
import { buildMessages, intakeSchema, MAX_DESCRIPTION, parseIntake, SYSTEM_PROMPT, type IntakeLine } from "../intake";
import { tokenCost } from "../money";

const INTAKE_MODEL = getModel("openai/gpt-oss-20b");
const MAX_OUTPUT_TOKENS = 3000;
const TIMEOUT_MS = 12_000;

const JSON_SCHEMA = z.toJSONSchema(intakeSchema);

/**
 * The most one call can cost. Counting every character as a token (four for the
 * visitor's text, which may not be Latin script) is a safe upper bound.
 */
export const WORST_CASE_CALL_USD =
  tokenCost(SYSTEM_PROMPT.length + JSON.stringify(JSON_SCHEMA).length + MAX_DESCRIPTION * 4, INTAKE_MODEL.input) +
  tokenCost(MAX_OUTPUT_TOKENS, INTAKE_MODEL.output);

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
});

/** Turns a description into workload lines. Throws on any failure; the caller falls back to the form. */
export async function readWorkload(description: string, apiKey: string, fetcher: typeof fetch = fetch): Promise<IntakeLine[]> {
  const response = await fetcher("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: INTAKE_MODEL.id,
      messages: buildMessages(description),
      temperature: 0,
      reasoning_effort: "low",
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      response_format: { type: "json_schema", json_schema: { name: "workload", strict: true, schema: JSON_SCHEMA } },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`LLM request failed with ${response.status}`);
  const completion = completionSchema.parse(await response.json());
  return parseIntake(completion.choices[0].message.content, description);
}
