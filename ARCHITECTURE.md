# Architecture

```mermaid
flowchart LR
  U[Visitor] --> F[Form in the browser, saved to localStorage]
  U -->|plain English| I["/api/intake"]
  I --> Q{IP limit and daily cap}
  Q -->|over limit or error| F
  Q -->|ok| G[gpt-oss-20b on Groq]
  G --> V[Zod check and stated-number check]
  V -->|lines with guesses marked| F
  F --> E[Cost engine: pure TypeScript]
  E --> R[Results]
  R -->|share| P["/api/reports"]
  R -->|email| L["/api/leads"]
  P --> S[(Supabase)]
  L --> S
  L --> M[Resend]
  S --> X["/r/:id page and preview image"]
```

## From description to report

1. The browser sends the text to `/api/intake`. The server checks the length, the visitor's hourly limit and the daily spend cap, in that order.
2. The LLM returns JSON that must match a schema. The server checks it again, then marks every value it cannot trace to the user's words.
3. The user reviews the lines. No cost appears until they press "See my savings".
4. The engine runs in the browser, so results are instant and a report view costs nothing.
5. To save or share, the browser sends the **inputs** only. The server recalculates the result, so nobody can publish a fake saving.
6. The report is stored with its results. A shared link keeps the prices of the day it was made.

## How the engine applies levers

`monthlyCost(line, setup)` prices one complete setup. The engine moves from the current setup to the recommended one a step at a time, and each lever is credited with the drop at its step:

1. **Model** first, because it changes the price that every other lever acts on.
2. **Routing**, which splits traffic between the chosen model and a smaller one.
3. **Batch**, which takes the requests that can wait out of the live stream.
4. **Caching**, on the live requests that remain.
5. **Meterline's 20%**, shown separately. It is a sales offer, not something the user can do alone. We leave batch-priced traffic out because the discount is off list price.

The steps add up to the total by construction, and a test checks this across thousands of combinations.

### Assumptions

- **Cache hits:** traffic is steady, and a prefix stays warm for five minutes after its last use. The hit rate is `1 - e^(-requests per five minutes)`, capped at 95%, and misses pay the write price. This keeps us from promising caching savings to quiet workloads.
- **Easy share for routing:** classification 60%, summarisation 50%, chat and RAG 40%, code 30%, agentic 20%. This is our judgment: the more steps a task has, the more a weak answer costs. Routing is only recommended for "good enough" lines. "Must stay frontier" lines see it as an uncounted what-if.
- **Switching costs:** a new model must save at least 10% of the line, and routing at least 5%.
- **Tokens:** a new model is assumed to use the same number of tokens. This is the largest source of error, and the results page says so.

## Why this stack

- **Next.js and TypeScript:** one project gives a fast static page, API routes that keep keys on the server, server-rendered reports for link previews, and generated preview images.
- **Supabase:** Postgres gives an atomic quota function, so limits hold across serverless instances. We call its REST API with `fetch` and need no client library.
- **gpt-oss-20b on Groq:** cheap, fast, and able to follow a JSON schema. Extraction does not need a frontier model, and a cost tool should follow its own advice.
- **Zod:** one schema gives the TypeScript type, the form check, the API check and the LLM's JSON schema.

## Keeping LLM cost and delay bounded

- Input is limited to 1,500 characters, output to 3,000 tokens, and a call to 12 seconds.
- Each visitor gets 10 reads an hour. IP addresses are hashed before they are stored.
- Before each call, its worst-case cost is taken from a $2 daily allowance, below the $5 limit. When it runs out, or if the database is down, the LLM is not called and the page asks the user to fill in the form.
- Leads are limited to 10 an hour and saved links to 30. The lead form also has a hidden field that catches simple bots.

## At 10,000 reports a day

- The engine runs in the browser, so calculation needs no change.
- Intake would use up the $2 allowance. I would cache answers to identical descriptions and raise the cap in line with lead value.
- Reports never change, so I would cache report pages and preview images at the CDN. That matters most when one link goes viral.
- Emails would move to a queue with retries. Today a failed email is not retried, though the lead is saved and the user sees the link.
- I would delete expired rows from `counters` on a schedule and add a CAPTCHA only if abuse appears.
