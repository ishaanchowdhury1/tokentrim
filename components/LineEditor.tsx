"use client";

import { useId } from "react";
import { MODELS, PROVIDER_IDS, PROVIDERS } from "@/lib/catalog";
import { checkLine, type DraftLine } from "@/lib/draft";
import type { IntakeField } from "@/lib/intake";
import { QUALITIES, QUALITY_IDS, TASK_IDS, TASKS, type Quality, type Task } from "@/lib/workload";

interface Props {
  line: DraftLine;
  number: number;
  onChange: (line: DraftLine) => void;
  onRemove?: () => void;
}

export function LineEditor({ line, number, onChange, onRemove }: Props) {
  const id = useId();
  const { errors } = checkLine(line);

  const set = (change: Partial<DraftLine>, field?: IntakeField) =>
    onChange({ ...line, ...change, inferred: line.inferred.filter((f) => f !== field) });

  const label = (field: IntakeField, text: string) => (
    <label htmlFor={`${id}-${field}`} className="label">
      {text}
      {line.inferred.includes(field) && (
        <span className="ml-2 rounded-sm bg-guess px-1.5 py-0.5 text-xs font-semibold">Our guess</span>
      )}
    </label>
  );

  const numberField = (field: "requestsPerMonth" | "inputTokens" | "outputTokens", text: string) => (
    <div>
      {label(field, text)}
      <input
        id={`${id}-${field}`}
        className="field"
        inputMode="numeric"
        autoComplete="off"
        value={line[field]}
        onChange={(e) => set({ [field]: e.target.value }, field)}
        aria-invalid={Boolean(errors[field])}
        aria-describedby={errors[field] ? `${id}-${field}-error` : undefined}
      />
      {errors[field] && (
        <p id={`${id}-${field}-error`} className="mt-1 text-sm text-pen">
          {errors[field]}
        </p>
      )}
    </div>
  );

  const slider = (field: "prefixShare" | "deferrableShare", key: "prefixPercent" | "deferrablePercent", text: string, hint: string) => (
    <div>
      {label(field, text)}
      <div className="mt-1 flex items-center gap-3">
        <input
          id={`${id}-${field}`}
          type="range"
          min={0}
          max={100}
          step={5}
          value={line[key]}
          onChange={(e) => set({ [key]: Number(e.target.value) }, field)}
          aria-describedby={`${id}-${field}-hint`}
          aria-valuetext={`${line[key]}%`}
          className="h-11 min-w-0 flex-1 accent-save"
        />
        <span className="w-12 text-right font-semibold">{line[key]}%</span>
      </div>
      <p id={`${id}-${field}-hint`} className="text-sm text-muted">
        {hint}
      </p>
    </div>
  );

  return (
    <fieldset className="border-t border-rule px-4 py-6 sm:px-6">
      <legend className="sr-only">Workload line {number}</legend>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Line {number}</h3>
        {onRemove && (
          <button type="button" className="min-h-11 cursor-pointer px-2 text-sm font-medium text-pen underline" onClick={onRemove}>
            Remove line {number}
          </button>
        )}
      </div>

      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-3">
        <div>
          {label("modelId", "Model you use now")}
          <select id={`${id}-modelId`} className="field" value={line.modelId} onChange={(e) => set({ modelId: e.target.value }, "modelId")}>
            {PROVIDER_IDS.map((p) => (
              <optgroup key={p} label={PROVIDERS[p].name}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                    {m.legacy ? " (older)" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          {label("task", "Task")}
          <select id={`${id}-task`} className="field" value={line.task} onChange={(e) => set({ task: e.target.value as Task }, "task")}>
            {TASK_IDS.map((t) => (
              <option key={t} value={t}>
                {TASKS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          {label("quality", "Quality you need")}
          <select id={`${id}-quality`} className="field" value={line.quality} onChange={(e) => set({ quality: e.target.value as Quality }, "quality")}>
            {QUALITY_IDS.map((q) => (
              <option key={q} value={q}>
                {QUALITIES[q]}
              </option>
            ))}
          </select>
        </div>
        {numberField("requestsPerMonth", "Requests per month")}
        {numberField("inputTokens", "Input tokens per request")}
        {numberField("outputTokens", "Output tokens per request")}
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <div>
          {slider("prefixShare", "prefixPercent", "Input repeated every time", "System prompt, instructions, shared context")}
          <label className="mt-1 flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="size-5 accent-save" checked={line.alreadyCached} onChange={(e) => set({ alreadyCached: e.target.checked })} />
            We already use prompt caching
          </label>
        </div>
        <div>
          {slider("deferrableShare", "deferrablePercent", "Requests that can wait 24 hours", "Nightly jobs, backfills, reports")}
          <label className="mt-1 flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="size-5 accent-save" checked={line.alreadyBatched} onChange={(e) => set({ alreadyBatched: e.target.checked })} />
            We already send those as batch jobs
          </label>
        </div>
      </div>
    </fieldset>
  );
}
