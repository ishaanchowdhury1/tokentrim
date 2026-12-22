# Unit economics

These are assumptions to test, not data. Meterline is fictional.

## What a customer is worth

| Assumption | Value |
| --- | --- |
| Customer's LLM usage at list price, **after** optimising | $5,000 a month |
| Meterline charges 20% less | $4,000 a month |
| Gross margin on that revenue | 15%, or $600 a month |
| Average customer lifetime | 18 months |
| **Lifetime gross profit** | **$10,800** |

Margin is thin because Meterline resells capacity. It must buy at about $3,400 to sell at $4,000.

"After optimising" matters. The example in the brief falls from roughly $8,600 to $225 a month in our own tool. That user gets a great report and is worth almost nothing to Meterline. The valuable customer still has a large real-time bill **after** the cheap fixes, so sales should rank leads by remaining spend, not by savings.

## Funnel

| Step | Rate | From 1,000 reports |
| --- | --- | --- |
| Report to call booked | 2% | 20 |
| Call to paying customer | 15% | 3 |

That is 0.3% overall, so a finished report is worth 0.3% x $10,800 = **$32**.

## Cost per customer by channel

No paid ads, so the cost is time, priced at $40 an hour.

| Channel | Time | Reports | Call rate | Close rate | Customers | Cost each |
| --- | --- | --- | --- | --- | --- | --- |
| Show HN and article | 20 h, $800 | 600 | 2% | 15% | 1.8 | $444 |
| Reddit, Discord, newsletters | 15 h, $600 | 200 | 2% | 15% | 0.6 | $1,000 |
| Direct outreach | 40 h, $1,600 | 60 | 15% | 20% | 1.8 | $889 |
| Link in Meterline's dashboard | 10 h, $400 | 100 | 10% | 25% | 2.5 | $160 |

Sales calls add cost. At one hour per call and a 15% close rate, each customer takes about 7 calls, or $270.

Running the tool is close to free: LLM spend is capped at $2 a day, or $60 a month.

## What conversion makes it profitable

I want lifetime profit to be at least three times acquisition cost, so up to $3,600 per customer. For the weakest channel above, $600 buys 200 reports, or $3 a report. After the $270 for calls, $3,330 is left, so break-even against that target needs $3 / $3,330 = **0.09%** of reports to become customers. We assume 0.3%, which leaves room to be wrong by three times.

At 0.3%, paid traffic works only below about **$10 per finished report**.

## $1M ARR in 18 months

- $4,000 a month is $48,000 a year, so $1M needs **21 customers**.
- At 0.3%, that is **7,000 reports**, or about 390 a month.
- At 15% margin, $1M ARR gives only $150,000 a year in gross profit.

What would have to be true:

1. **About 390 finished reports every month, not one launch spike.** Shared links and price-change emails have to bring people back.
2. **Enough large leftover bills.** If the average customer is $2,500 a month instead of $5,000, we need 42 customers and 14,000 reports.
3. **Few customers leave.** Losing 3% a month means finding roughly five more to end at 21.
4. **List prices do not fall faster than usage grows.** This is the biggest risk. A 50% price cut halves revenue from every customer overnight.

I would check number 2 first. The tool measures it from day one: the share of reports with more than $5,000 a month left after optimising.
