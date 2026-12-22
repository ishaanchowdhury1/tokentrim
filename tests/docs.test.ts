import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { pricingSources, tierTables } from "@/lib/docs";

const update = process.env.UPDATE_DOCS === "1";
const START = "<!-- generated:start -->";
const END = "<!-- generated:end -->";

it("PRICING_SOURCES.md lists exactly the prices the engine uses", () => {
  if (update) writeFileSync("PRICING_SOURCES.md", pricingSources());
  expect(readFileSync("PRICING_SOURCES.md", "utf8")).toBe(pricingSources());
});

it("MODEL_TIERS.md shows exactly the tiers the engine uses", () => {
  const block = `${START}\n${tierTables()}\n${END}`;
  const file = readFileSync("MODEL_TIERS.md", "utf8");
  if (update) writeFileSync("MODEL_TIERS.md", file.replace(new RegExp(`${START}[\\s\\S]*${END}`), () => block));
  expect(readFileSync("MODEL_TIERS.md", "utf8")).toContain(block);
});
