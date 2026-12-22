import { getModel, PROVIDERS } from "@/lib/catalog";
import { num, percent, price, usd } from "@/lib/format";
import { LEVERS, type Lever, type LineResult, type Result } from "@/lib/optimise";
import { TIER_NAMES } from "@/lib/tiers";
import { QUALITIES, TASKS } from "@/lib/workload";

const LEVER_TEXT: Record<Lever, { name: string; detail: string }> = {
  downgrade: { name: "Cheaper model", detail: "Same quality bar, lower price" },
  routing: { name: "Routing", detail: "Easy requests go to a small model" },
  batch: { name: "Batch pricing", detail: "Work that can wait 24 hours" },
  caching: { name: "Prompt caching", detail: "Repeated input at the cached rate" },
};

export function Headline({ result }: { result: Result }) {
  const { current, optimised, annualSavings, monthlySavings, verdict } = result;
  if (verdict === "efficient") {
    return (
      <div className="p-5 sm:p-8">
        <h2 className="text-3xl font-bold sm:text-4xl">Your setup is already efficient.</h2>
        <p className="mt-3 max-w-prose text-lg">
          You spend about {usd(current)} a month.{" "}
          {monthlySavings >= 1
            ? `The most we could trim is ${usd(monthlySavings)} a month, which is probably not worth an engineer's time.`
            : "We found nothing worth changing at today's prices."}
        </p>
      </div>
    );
  }
  return (
    <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <h2 className="text-lg font-semibold">You could save</h2>
        <p className="font-display text-6xl font-extrabold tracking-tight text-save sm:text-8xl">{usd(annualSavings)}</p>
        <p className="mt-1 text-lg">a year, or {usd(monthlySavings)} a month</p>
      </div>
      <dl className="grid grid-cols-2 gap-x-8 md:text-right">
        <div>
          <dt className="text-sm text-muted">You pay now, monthly</dt>
          <dd className="mt-1 font-display text-3xl font-bold">
            <span className="struck px-1">{usd(current)}</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">After changes, monthly</dt>
          <dd className="mt-1 font-display text-3xl font-bold">{usd(optimised)}</dd>
        </div>
      </dl>
    </div>
  );
}

function LeverChart({ result }: { result: Result }) {
  const max = Math.max(...LEVERS.map((l) => result.savings[l]));
  return (
    <section className="border-t border-rule p-5 sm:p-8">
      <h3 className="text-xl font-bold">Where the savings come from</h3>
      <p className="mt-1 max-w-prose text-sm text-muted">
        Applied in this order. Each bar counts only what it adds after the ones above it, so they add up to {usd(result.monthlySavings)} a month.
      </p>
      <dl className="mt-5 space-y-4">
        {LEVERS.map((lever) => (
          <div key={lever} className="grid grid-cols-[1fr_auto] gap-x-4 sm:grid-cols-[14rem_1fr_6rem] sm:items-center">
            <dt>
              <span className="font-semibold">{LEVER_TEXT[lever].name}</span>
              <span className="block text-sm text-muted">{LEVER_TEXT[lever].detail}</span>
            </dt>
            <dd className="order-3 col-span-2 mt-2 h-6 bg-page sm:order-none sm:col-span-1 sm:mt-0" aria-hidden="true">
              <div className="h-full bg-save" style={{ width: `${(result.savings[lever] / max) * 100}%` }} />
            </dd>
            <dd className="text-right font-semibold">{result.savings[lever] > 0 ? usd(result.savings[lever]) : "None"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function LineCard({ result, number }: { result: LineResult; number: number }) {
  const { line, current, optimised, options, route, routingWhatIf } = result;
  const now = getModel(line.modelId);
  const next = getModel(result.recommendedModelId);
  const saved = current - optimised;
  return (
    <section className="border-t border-rule p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-xl font-bold">
          {number}. {TASKS[line.task]}
        </h3>
        <p className="text-sm text-muted">
          {num(line.requestsPerMonth)} requests a month, {num(line.inputTokens)} tokens in, {num(line.outputTokens)} out
        </p>
      </div>

      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-muted">Now</dt>
          <dd className="font-semibold">{now.name}</dd>
          <dd>{usd(current)} a month</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Change to</dt>
          <dd className="font-semibold">
            {next.id === now.id ? `Keep ${now.name}` : next.name}
            {route && ` + ${getModel(route.modelId).name}`}
          </dd>
          <dd>{usd(optimised)} a month</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Saves</dt>
          <dd className="font-display text-2xl font-bold text-save">{usd(saved)} a month</dd>
        </div>
      </dl>
      <p className="mt-3 max-w-prose">{result.reason}</p>
      {routingWhatIf && routingWhatIf.monthly >= 1 && (
        <p className="mt-2 max-w-prose text-sm text-muted">
          Not counted: if you let {getModel(routingWhatIf.modelId).name} take the easiest {percent(routingWhatIf.share)}, you would save another{" "}
          {usd(routingWhatIf.monthly)} a month.
        </p>
      )}

      <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={`Model options for line ${number}`}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="pb-2 text-left font-semibold">
            Best options for “{QUALITIES[line.quality].toLowerCase()}”
          </caption>
          <thead>
            <tr className="border-y border-rule text-muted">
              <th scope="col" className="py-2 pr-4 font-medium">Model</th>
              <th scope="col" className="py-2 pr-4 font-medium">Quality</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Per 1M in / out</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Monthly</th>
              <th scope="col" className="py-2 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {options.map((option) => {
              const model = getModel(option.modelId);
              return (
                <tr key={option.modelId} className="border-b border-rule align-top">
                  <th scope="row" className="py-2.5 pr-4 font-semibold">
                    {model.name}
                    {option.modelId === next.id && <span className="block text-save">Our pick</span>}
                  </th>
                  <td className="py-2.5 pr-4">{TIER_NAMES[String(option.tier)]}</td>
                  <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                    {price(model.input)} / {price(model.output)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-semibold">{usd(option.monthly)}</td>
                  <td className="py-2.5 text-muted">{option.tradeOff}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Assumptions({ result }: { result: Result }) {
  const providers = new Set(
    result.lines.flatMap((l) => [l.line.modelId, l.recommendedModelId, ...(l.route ? [l.route.modelId] : [])]).map((id) => getModel(id).provider),
  );
  return (
    <details className="border-t border-rule p-5 sm:p-8">
      <summary className="cursor-pointer text-lg font-semibold">How we worked this out, and what could change it</summary>
      <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5">
        <li>Prices are list prices checked on {result.pricesCheckedOn}. Taxes and existing discounts are not included.</li>
        <li>
          We assume a new model uses the same number of tokens. Reasoning models can write many more output tokens, and tokenizers differ, so test
          with your own prompts.
        </li>
        <li>Quality tiers come from public benchmarks, not from your data. Benchmark scores are often measured at high reasoning effort.</li>
        <li>Cache hits are estimated from your traffic, at most 95%. We count no cache hits inside batch jobs, and none for repeated input under 1,024 tokens.</li>
        <li>We only suggest a new model if it saves at least 10% of that line’s bill.</li>
      </ul>
      <p className="mt-4">Official prices:</p>
      <ul className="mt-1 flex flex-wrap gap-x-5">
        {[...providers].map((p) => (
          <li key={p}>
            <a className="inline-block py-2 underline" href={PROVIDERS[p].pricingUrl}>
              {PROVIDERS[p].name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Results({ result, children }: { result: Result; children?: React.ReactNode }) {
  return (
    <div className="sheet">
      <Headline result={result} />
      {result.verdict !== "efficient" && <LeverChart result={result} />}
      {children}
      {result.lines.map((line, i) => (
        <LineCard key={i} result={line} number={i + 1} />
      ))}
      <Assumptions result={result} />
    </div>
  );
}
