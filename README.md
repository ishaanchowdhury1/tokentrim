# TokenTrim

TokenTrim tells engineers and founders what their LLM API bill should be. Describe your workload in plain English and it shows which cheaper models, caching and batch prices would meet your quality bar, and what you would save. It is free, needs no login, and brings leads to Meterline (a fictional company) by finding teams with large, inefficient bills.

- **Live app:** https://tokentrim-lyart.vercel.app
- **Demo video:** TODO(ishaan): add the video link

![Home page](docs/home.png)
![Results](docs/results.png)
![Report on a phone](docs/report-mobile.png)
![Link preview](docs/link-preview.png)

## Quick start

Needs Node 22.

```bash
npm ci
npm run dev        # http://localhost:3000
npm test
npm run lint && npm run typecheck
```

It runs with no environment variables: reports are kept in memory and plain-English intake is off. Copy `.env.example` to `.env.local` to switch things on.

| Variable | Needed for |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Saving reports and leads, and all rate limits. Required in production |
| `GROQ_API_KEY` | Plain-English intake. Without it people use the form |
| `RESEND_API_KEY`, `EMAIL_FROM` | Emailing the report. The sender's domain must be verified in Resend |
| `SITE_URL` | Links in emails and previews. Optional on Vercel |

## Deploy

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Import this repo in Vercel and add the variables above.
3. Deploy.

## Decisions

1. **Tiers come from scores and cutoffs in code, not a hand-written list.** Anyone can challenge a cutoff in `lib/tiers.ts`. The cost: a model with no public score is never recommended, even if it is good.
2. **Every saving is a difference between two full cost calculations.** Adding up separate percentages is simpler but double-counts. The cost: a lever's figure depends on the order, so we show the order.
3. **The LLM's word is not trusted on what the user "stated".** If a number is not in the text, code marks it as our guess. The cost: a number written in words, such as "forty thousand", is marked as a guess too.
4. **The spend cap reserves worst-case cost and never refunds.** It cannot be overshot by simultaneous calls. The cost: intake switches off earlier than the real spend requires.
5. **Sharing does not need an email.** We lose some leads, but the shared link is how the next visitor arrives.

More detail: [ARCHITECTURE](ARCHITECTURE.md), [MODEL_TIERS](MODEL_TIERS.md), [PRICING_SOURCES](PRICING_SOURCES.md), [PROMPTS](PROMPTS.md), [TESTS](TESTS.md).
