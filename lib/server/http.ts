import "server-only";
import type { z } from "zod";

export const problem = (status: number, error: string) => Response.json({ error }, { status });

const MAX_BODY_CHARS = 20_000;

type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

/** Reads and validates a JSON body, or returns the error response to send. */
export async function readJson<S extends z.ZodType>(request: Request, schema: S): Promise<Parsed<z.output<S>>> {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return { ok: false, response: problem(413, "That request is too large.") };
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { ok: false, response: problem(400, "The request was not valid JSON.") };
  }
  const result = schema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, response: problem(422, result.error.issues[0]?.message ?? "Check the form and try again.") };
}
