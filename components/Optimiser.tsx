"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROVIDER_IDS, PROVIDERS, type ProviderId } from "@/lib/catalog";
import { newLine, toDraftLine, toWorkload, updateDraft, useDraft, type DraftLine } from "@/lib/draft";
import { MAX_DESCRIPTION, type IntakeLine } from "@/lib/intake";
import { optimise } from "@/lib/optimise";
import { LineEditor } from "./LineEditor";
import { ReportActions } from "./ReportActions";
import { Results } from "./Results";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const newKey = () => Math.random().toString(36).slice(2);

function Intake({ onRead }: { onRead: (lines: IntakeLine[]) => void }) {
  const { description } = useDraft();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const setDescription = (text: string) => updateDraft((d) => ({ ...d, description: text }));

  async function read() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await response.json();
      if (response.ok) onRead(data.lines);
      else setError(data.error);
    } catch {
      setError("That took too long or the connection dropped. Fill in the form below instead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-4 sm:p-6">
      <label htmlFor="description" className="font-display text-2xl font-bold">
        Describe what you run
      </label>
      <p id="description-hint" className="mt-1 text-muted">
        Which models, what for, and roughly how much. We turn it into the lines below for you to check.
      </p>
      <textarea
        id="description"
        aria-describedby="description-hint"
        className="mt-3 block min-h-28 w-full rounded border border-field p-3 text-base"
        maxLength={MAX_DESCRIPTION}
        value={description}
        placeholder={`For example: ${EXAMPLE}`}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={read} disabled={busy || description.trim().length < 15}>
          {busy ? "Reading…" : "Fill in the form for me"}
        </button>
        {!description && (
          <button type="button" className="btn-quiet" onClick={() => setDescription(EXAMPLE)}>
            Use the example
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded bg-guess p-3">
          {error}
        </p>
      )}
    </div>
  );
}

export function Optimiser() {
  const draft = useDraft();
  const [notice, setNotice] = useState("");
  const [scrollToResults, setScrollToResults] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLHeadingElement>(null);

  const workload = useMemo(() => toWorkload(draft), [draft]);
  const result = useMemo(() => (workload && draft.showResults ? optimise(workload) : null), [workload, draft.showResults]);

  useEffect(() => {
    if (scrollToResults) resultsRef.current?.focus();
  }, [scrollToResults]);

  const setLines = (change: (lines: DraftLine[]) => DraftLine[]) => updateDraft((d) => ({ ...d, lines: change(d.lines) }));

  function onRead(lines: IntakeLine[]) {
    // Results stay hidden until the reader has checked the extracted numbers.
    updateDraft((d) => ({ ...d, lines: lines.map((l) => toDraftLine(l, newKey())), showResults: false }));
    setNotice(`We found ${lines.length === 1 ? "1 line" : `${lines.length} lines`}. Check the fields marked “Our guess”, then see your savings.`);
    linesRef.current?.focus();
  }

  const toggleProvider = (id: ProviderId) =>
    updateDraft((d) => ({ ...d, excluded: d.excluded.includes(id) ? d.excluded.filter((p) => p !== id) : [...d.excluded, id] }));

  return (
    <>
      <div className="sheet">
        <Intake onRead={onRead} />

        <div className="border-t border-rule px-4 pt-6 pb-4 sm:px-6">
          <h2 ref={linesRef} tabIndex={-1} className="text-2xl font-bold">
            Check your workload
          </h2>
          <p role="status" className={notice ? "mt-2 rounded bg-guess p-3" : "mt-1 text-muted"}>
            {notice || "Or fill this in yourself. Add one line per job."}
          </p>
        </div>

        {draft.lines.map((line, i) => (
          <LineEditor
            key={line.key}
            line={line}
            number={i + 1}
            onChange={(next) => setLines((lines) => lines.map((l) => (l.key === line.key ? next : l)))}
            onRemove={draft.lines.length > 1 ? () => setLines((lines) => lines.filter((l) => l.key !== line.key)) : undefined}
          />
        ))}

        <fieldset className="border-t border-rule px-4 py-5 sm:px-6">
          <legend className="sr-only">Providers you cannot use</legend>
          <p className="label" aria-hidden="true">
            Providers you cannot use
          </p>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {PROVIDER_IDS.map((id) => (
              <label key={id} className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="size-5 accent-save" checked={draft.excluded.includes(id)} onChange={() => toggleProvider(id)} />
                {PROVIDERS[id].name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-3 border-t border-rule p-4 sm:p-6">
          <button
            type="button"
            className="btn"
            disabled={!workload}
            onClick={() => {
              updateDraft((d) => ({ ...d, showResults: true }));
              setScrollToResults((n) => n + 1);
            }}
          >
            See my savings
          </button>
          {draft.lines.length < 10 && (
            <button type="button" className="btn-quiet" onClick={() => setLines((lines) => [...lines, newLine(newKey())])}>
              Add another line
            </button>
          )}
          {!workload && <p className="self-center text-pen">Fix the fields marked in red first.</p>}
        </div>
      </div>

      {result && workload && (
        <div ref={resultsRef} tabIndex={-1} aria-label="Your results" role="region" className="mt-8 scroll-mt-4 outline-none">
          <Results result={result}>
            {/* A changed workload is a different report, so its saved link and form start fresh. */}
            <ReportActions key={JSON.stringify(workload)} source={{ workload }} result={result} />
          </Results>
        </div>
      )}
    </>
  );
}
