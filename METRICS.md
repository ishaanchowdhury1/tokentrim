# Metrics

## North Star: qualified reports per week

A qualified report is a finished report that still has more than $5,000 a month of spend after optimising.

It counts only when both sides win. The user finished and got an answer, and Meterline found a team it can sell to. People use this tool a few times a year, so daily or monthly active users would look bad even if it worked perfectly. Total savings shown is tempting but easy to inflate: one visitor typing a billion requests would double it.

## Three inputs that drive it

1. **Finish rate:** visitors who see results. This tests whether the plain-English box removes the hard part. Target 33%.
2. **Share rate:** reports that get a public link, and visits per link. This tells us whether growth continues without new posts. Target 15%, with two new visitors per link.
3. **Qualified share:** finished reports that pass the $5,000 line. This tells us whether we reach companies or hobbyists. Target 10%.

## What I would instrument first

Four events with no personal data: `intake_result` (success, fallback or limit), `results_seen` (with a spend band), `link_created` and `lead_sent` (by type). I would also record which guessed fields people correct, because that shows where the prompt is wrong.

Nothing is instrumented yet. Reports and leads can be counted in the database today, but visits and finish rate cannot.

## Numbers that would change my mind

- **Fewer than 2% of finished reports are qualified after 500 reports.** The tool attracts people Meterline cannot sell to. I would change the audience, not the page.
- **Finish rate under 15%** when intake is working. The form asks too much, so I would build usage-file import next.
- **Call requests under 0.5% of reports.** People take the free advice and leave. I would test putting Meterline's offer inside each recommendation.

A guardrail: about one report in ten should say "already efficient". If that falls to zero, either the audience is narrow or the engine is overselling.
