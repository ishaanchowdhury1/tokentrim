import { ImageResponse } from "next/og";
import { getModel } from "@/lib/catalog";
import { usd } from "@/lib/format";
import { loadReport } from "@/lib/server/loadReport";

export const alt = "TokenTrim LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = await loadReport((await params).id);
  const result = report?.result;
  const efficient = !result || result.verdict === "efficient";
  const big = !result ? "TokenTrim" : efficient ? "Already lean" : usd(result.annualSavings);
  const top = !result ? "What should your LLM bill be?" : efficient ? "This LLM setup is" : "This LLM bill could drop by";
  const change = result?.lines[0];
  const from = change && getModel(change.line.modelId).name;
  const to = change && getModel(change.recommendedModelId).name;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#14231c", color: "#fff", padding: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <span>TokenTrim</span>
          <span style={{ color: "#a9c0b4" }}>by Meterline</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 44 }}>{top}</span>
          <span style={{ fontSize: efficient ? 150 : 190, lineHeight: 1.05, letterSpacing: -6, color: "#7fe0ae" }}>{big}</span>
          <span style={{ fontSize: 44, height: 54 }}>{efficient ? "" : "a year"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#a9c0b4" }}>
          <span>{from === to ? (from ?? "Free, no login") : `${from} to ${to}`}</span>
          <span style={{ color: "#fff" }}>What should yours be?</span>
        </div>
      </div>
    ),
    size,
  );
}
