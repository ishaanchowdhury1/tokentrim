import { describe, expect, it } from "vitest";
import { tokenCost } from "@/lib/money";

describe("tokenCost", () => {
  it("prices one million tokens at the per-million rate", () => {
    expect(tokenCost(1_000_000, 3)).toBe(3);
  });

  it("rejects negative input", () => {
    expect(() => tokenCost(-1, 3)).toThrow();
  });
});
