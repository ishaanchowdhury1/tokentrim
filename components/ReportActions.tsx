"use client";

import { useState, type FormEvent } from "react";
import { usd } from "@/lib/format";
import { SPEND_BANDS, type Lead } from "@/lib/lead";
import type { Result } from "@/lib/optimise";
import type { Workload } from "@/lib/workload";

export type Source = { reportId: string } | { workload: Workload };

async function post<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("We could not reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Something went wrong on our side. Try again in a minute.");
  return data as T;
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Try again.");

function pitch(result: Result): { kind: Lead["kind"]; title: string; text: string; button: string } {
  if (result.verdict === "high") {
    const extra = usd(result.committedExtra);
    const worthLeading = result.committedExtra >= 50;
    return {
      kind: "call",
      title: worthLeading ? `Meterline can take another ${extra} a month off` : "Let Meterline make the switch for you",
      text: `${
        worthLeading ? "" : "Meterline’s gateway sends each request to the cheapest model that can handle it, so you don’t have to rebuild. "
      }Its 20% off list price would save another ${extra} a month on your remaining real-time spend, not counted above. Leave your email and we’ll arrange a call and send you this report.`,
      button: "Book a call",
    };
  }
  if (result.verdict === "efficient") {
    return {
      kind: "price_alert",
      title: "Tell me when prices drop for my stack",
      text: "Prices change every few weeks. We will email you only when a change would save you money.",
      button: "Notify me",
    };
  }
  return {
    kind: "report",
    title: "Save this report",
    text: "We will email you the link, so you can come back to it or forward it.",
    button: "Email me the report",
  };
}

function ShareLink({ source, result }: { source: Source; result: Result }) {
  const [url, setUrl] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function copyLink() {
    setBusy(true);
    setMessage("");
    try {
      const id = "reportId" in source ? source.reportId : (await post<{ id: string }>("/api/reports", source.workload)).id;
      const link = url ?? `${location.origin}/r/${id}`;
      setUrl(link);
      // Safari can refuse the clipboard after a request, so the link is always shown as well.
      const copied = await navigator.clipboard.writeText(link).then(() => true, () => false);
      setMessage(copied ? "Link copied." : "Copy the link below.");
    } catch (error) {
      setMessage(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  const shareText =
    result.verdict === "efficient"
      ? "I checked our LLM bill and it is already lean. Check yours:"
      : `Our LLM bill could be ${usd(result.annualSavings)} a year lower. Check yours:`;

  return (
    <div>
      <h3 className="text-xl font-bold">Share it</h3>
      <p className="mt-1">The public page shows models, volumes and savings. It never shows your email or company.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-quiet" onClick={copyLink} disabled={busy}>
          {busy ? "Creating link…" : url || "reportId" in source ? "Copy link" : "Create share link"}
        </button>
        {url && (
          <a className="btn-quiet" href={`https://x.com/intent/post?${new URLSearchParams({ text: shareText, url })}`} target="_blank" rel="noreferrer">
            Post on X
          </a>
        )}
      </div>
      <p role="status" className="mt-2 text-sm">
        {message}
      </p>
      {url && (
        <a href={url} className="text-sm break-all underline">
          {url}
        </a>
      )}
    </div>
  );
}

function LeadForm({ source, result }: { source: Source; result: Result }) {
  const { kind, title, text, button } = pitch(result);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ id: string; emailed: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim() || undefined;
    setBusy(true);
    setError("");
    try {
      setSaved(
        await post("/api/leads", {
          lead: { kind, email: value("email"), company: value("company"), role: value("role"), spendBand: value("spendBand") },
          website: value("website"),
          source,
        }),
      );
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <div role="status">
        <h3 className="text-xl font-bold">Report saved</h3>
        <p className="mt-1">
          {saved.emailed ? "The link is on its way to your inbox." : "We could not send the email, so keep this link:"}{" "}
          <a className="underline" href={`/r/${saved.id}`}>
            Open your report
          </a>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1 max-w-prose">{text}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="label">
          Email
          <input className="field" type="email" name="email" required maxLength={200} autoComplete="email" />
        </label>
        <label className="label">
          Company (optional)
          <input className="field" name="company" maxLength={120} autoComplete="organization" />
        </label>
        <label className="label">
          Role (optional)
          <input className="field" name="role" maxLength={120} autoComplete="organization-title" />
        </label>
        <label className="label">
          Monthly LLM spend (optional)
          <select className="field" name="spendBand" defaultValue="">
            <option value="">Choose a range</option>
            {SPEND_BANDS.map((band) => (
              <option key={band}>{band}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="btn mt-4" disabled={busy}>
        {busy ? "Sending…" : button}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-pen">
          {error}
        </p>
      )}
    </form>
  );
}

export function ReportActions({ source, result }: { source: Source; result: Result }) {
  return (
    <section className="grid gap-8 border-t border-rule bg-save-soft p-5 sm:p-8 md:grid-cols-[3fr_2fr]">
      <LeadForm source={source} result={result} />
      <ShareLink source={source} result={result} />
    </section>
  );
}
