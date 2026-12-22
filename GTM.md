# Go-to-market

## Target user

The first backend or platform engineer at a 10 to 50 person B2B SaaS company, seed to Series A, that shipped an LLM feature 6 to 18 months ago. They chose the model, they get asked about the bill, and nobody has given them time to look into it. The CTO or a technical founder signs off.

Not hobbyists, whose bills are too small. Not enterprises, which already negotiate discounts.

## The moment they need this

The monthly invoice has jumped, and someone with a budget has asked why in Slack. They have an afternoon to come back with an answer. They search for:

- "reduce openai api cost"
- "gpt alternative cheaper same quality"
- "is prompt caching worth it"
- "openai batch api savings calculator"

The other trigger is a price or model launch, when everyone wonders whether to switch.

## Where they spend time

- Hacker News, especially threads about model launches and pricing
- Reddit: r/LocalLLaMA, r/LLMDevs, r/SaaS
- Newsletters: TLDR AI, Latent Space, Ben's Bites
- Discord: the Latent Space and LangChain servers
- X: people who post benchmark and price comparisons on launch day

## First 100 users in 30 days, no paid budget

| Days | Action | Expected users |
| --- | --- | --- |
| 1 to 5 | Message 40 engineers and founders I can reach directly. Offer to run their numbers with them and ask what looked wrong | 15 |
| 6 to 10 | Fix what they found. Ask five of them to share their report | 10 |
| 11 to 14 | Publish "We priced the same support bot on every current model", with the public reports linked | 20 |
| 15 to 16 | Show HN on a weekday morning US time, with the tier method and price sources in the first comment | 40 |
| 17 to 30 | Answer cost questions on Reddit and Discord with a worked report, not a bare link. Post within hours of any price change | 25 |

That is about 110. If Show HN fails, which is common, the rest gives about 70. I would then repeat days 11 to 14 for a code-assistant workload.

## The loop

Every report has a public link whose preview shows the saving. An engineer pastes it into Slack to answer "why is the bill so high?", so the CTO sees it next. The report page has one main button: check your own bill.

## A channel only Meterline has

Meterline's gateway sees which requests a cheaper model handled well. It can publish a monthly "what teams actually route away from frontier models" report from combined, anonymous data. It can also put a TokenTrim link in every customer's usage dashboard. A calculator without a gateway cannot copy either.

## Good week-1 numbers

- 300 visitors, 100 finished reports (33%)
- 15 shared links (15% of reports)
- 12 emails (12%)
- 3 reports showing over $1,000 a month in savings that ask for a call

If people finish reports but do not share or save them, the numbers are not believed. I would fix trust before adding traffic.

These are targets based on judgment, not results.
