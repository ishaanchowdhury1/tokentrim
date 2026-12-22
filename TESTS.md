# Tests

Run them all with `npm ci && npm test`. Run one file with `npx vitest run tests/engine.test.ts`.

## `tests/engine.test.ts`: cost engine (15)

- List-price bill matches a hand calculation
- Cached bill matches a hand calculation, including cache writes
- Batch discount applies only to requests that can wait
- Prefixes under 1,024 tokens are not cached
- Quiet workloads get a low cache hit rate
- Long prompts use the provider's long-context price
- **Levers are not double-counted: they add up exactly to the total for every model, task and quality combination**
- **Caching is credited at the new model's rate, not the replaced model's**
- No lever is negative and no bill goes up
- Only rated, non-preview models that meet the quality bar are recommended
- "Must stay frontier" traffic is never routed away
- The current provider wins when two models cost the same
- Excluded providers are never recommended
- An efficient setup is reported as efficient
- Meterline's discount stays out of the headline and off batch traffic

## `tests/intake.test.ts`: LLM output (9)

- Valid output is accepted and guesses are marked
- A "stated" number that is not in the text is marked as a guess
- A daily figure converted to a month is accepted as stated
- Rejected: non-JSON text, an unknown model, a missing field, an impossible volume, no lines
- Numbers such as "40k", "1.5 million" and "200,000" are read correctly

## `tests/server.test.ts`: limits and privacy (4)

- LLM calls stop before the daily cap is passed
- The IP limit blocks one address without affecting another
- Provider errors and invalid replies are rejected, which triggers the form
- Public reports drop emails and company names

## `tests/docs.test.ts` (2) and `tests/money.test.ts` (2)

- `PRICING_SOURCES.md` and `MODEL_TIERS.md` match the engine's data
- Token cost arithmetic, and rejection of negative input

The LLM and email providers are replaced with fakes, so tests need no keys.
