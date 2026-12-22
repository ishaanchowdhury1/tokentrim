import { describe, expect, it } from "vitest";
import { numbersIn, parseIntake } from "@/lib/intake";

const text = "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt.";
const valid = {
  modelId: "gpt-4.1", requestsPerMonth: 40_000, inputTokens: 3_000, outputTokens: 300, task: "chat",
  quality: "good", prefixShare: 0.7, deferrableShare: 0, stated: ["modelId", "requestsPerMonth", "task"],
};
const raw = (...lines: unknown[]) => JSON.stringify({ lines });

describe("parseIntake", () => {
  it("accepts valid output and marks what was not stated as inferred", () => {
    const [{ line, inferred }] = parseIntake(raw(valid), text);
    expect(line.requestsPerMonth).toBe(40_000);
    expect(inferred).toEqual(["inputTokens", "outputTokens", "quality", "prefixShare", "deferrableShare"]);
  });

  it("does not believe a 'stated' number that is not in the text", () => {
    const [{ inferred }] = parseIntake(raw({ ...valid, requestsPerMonth: 90_000 }), text);
    expect(inferred).toContain("requestsPerMonth");
  });

  it("accepts a stated daily figure converted to a month", () => {
    const [{ inferred }] = parseIntake(raw({ ...valid, requestsPerMonth: 6_000_000 }), "200k tickets every night");
    expect(inferred).not.toContain("requestsPerMonth");
  });

  it.each([
    ["text that is not JSON", "Sure! Here you go"],
    ["a model that does not exist", raw({ ...valid, modelId: "gpt-99" })],
    ["a missing field", raw({ ...valid, task: undefined })],
    ["an impossible volume", raw({ ...valid, requestsPerMonth: -5 })],
    ["no lines", raw()],
  ])("rejects %s", (_, output) => {
    expect(() => parseIntake(output, text)).toThrow();
  });
});

describe("numbersIn", () => {
  it("reads the ways people write volumes", () => {
    expect(numbersIn("40k chats, 1.5 million calls, 200,000 tags, 2 lakh")).toEqual([40_000, 1_500_000, 200_000, 200_000]);
  });
});
