import { ImageResponse } from "next/og";

export const alt = "TokenTrim: you're probably overpaying for your LLM";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#14231c", color: "#fff", padding: 64 }}>
        <span style={{ fontSize: 34 }}>TokenTrim</span>
        <span style={{ fontSize: 104, lineHeight: 1.05, letterSpacing: -3 }}>You’re probably overpaying for your LLM.</span>
        <span style={{ fontSize: 34, color: "#7fe0ae" }}>See what your bill should be. Free, no login.</span>
      </div>
    ),
    size,
  );
}
