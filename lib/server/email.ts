import "server-only";
import { usd } from "../format";
import type { Lead } from "../lead";
import { siteUrl } from "./reports";
import type { Report } from "./store";

const NEXT_STEP: Record<Lead["kind"], string> = {
  report: "The link always shows the prices from the day you ran it.",
  call: "Someone from Meterline will reply to this address to set up your call.",
  price_alert: "You are on the list to hear when a price change affects this stack.",
};

/** Sends the report link. Returns false rather than throwing: the lead is already saved. */
export async function sendReportEmail(report: Report, lead: Lead, fetcher: typeof fetch = fetch): Promise<boolean> {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) return false;
  const { current, optimised, annualSavings, verdict } = report.result;
  const headline =
    verdict === "efficient" ? "Your LLM setup is already efficient" : `Your LLM report: ${usd(annualSavings)} a year to save`;
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [lead.email],
        subject: headline,
        text: [
          `${headline}.`,
          `You spend ${usd(current)} a month now. With the changes in the report it would be ${usd(optimised)}.`,
          `Open your report: ${siteUrl()}/r/${report.id}`,
          NEXT_STEP[lead.kind],
          "TokenTrim, by Meterline",
        ].join("\n\n"),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
