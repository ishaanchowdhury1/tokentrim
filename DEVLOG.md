# Dev log

Technical notes on how the code changed. The day-by-day record, including hours and days off, is in [BUILD_LOG.md](BUILD_LOG.md).

## CI status

`.github/workflows/ci.yml` runs lint, type-check and tests on pull requests and on every push to `main`.

## 2026-12-18

- Set up Next.js, TypeScript, Tailwind, ESLint, Vitest and CI (#1).

## 2026-12-22

- **Cost engine (#2).** Prices, score-based tiers and the four levers. A test found routing showing a loss that caching hid. Fixed by requiring any replacement model to be cheaper before other levers apply.
- **Price ties (#2).** GPT-6 Luna and Claude Haiku 5.5 have identical prices, so the pick depended on list order. Ties now go to the user's current provider.
- **Intake and APIs (#3).** LLM output is checked twice: against a schema, and against the numbers in the user's text. Limits use one atomic Postgres function, tested against a real Postgres engine.
- **Interface (#4).** Form, results, public reports and preview images. Prices such as $0.0125 were being rounded, so up to four decimals are now shown.
- **Documents (#5, #6).** `PRICING_SOURCES.md` and `MODEL_TIERS.md` are generated from the engine's data, and a test fails if they drift.
- **Deployed to Vercel.** The form, results and AI-off fallback were checked on the live site.

## Known gaps

- The live site has no database or LLM key yet, so saving, sharing and plain-English intake are off there.
- Intake has only been tested with fake LLM replies.
- Report emails need a verified sender domain. Without one, the lead is saved and the link is shown on screen.
- A failed email is not retried.
- Visits and finish rate are not measured yet.
