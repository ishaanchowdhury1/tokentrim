# Retro

<!-- TODO(ishaan): 150 to 400 words each. Delete every comment like this one before submitting. -->

## 1. The hardest bug

<!-- TODO(ishaan): draft from the build record. Rerun the failing case yourself so you can explain it, then edit into your own words. -->

The hardest bug was one where every total was correct.

The cost engine applies four levers in order: cheaper model, routing, batch, caching. Each lever is credited with the drop in cost at its step, so the four always add up to the total. That was meant to prove there was no double-counting, and that test passed.

A second test failed. It runs every combination of model, task and quality, and checks that no single lever is ever negative. Somewhere, one was at -$3.84.

The totals were right, so the arithmetic was not the suspect. The question was which lever and which input. A small throwaway test printed the first failing cases, and they shared a pattern: Ministral 3 3B, classification, "good enough", with 80% of the input repeated.

The cause was in routing. It chose the small model by its final price, after caching. For that input it picked GPT-6 Luna, which is cheaper than Ministral only once caching applies. So routing made the bill go up, and caching then took credit for bringing it down. A user would have seen a loss in one bar and an inflated saving in the next.

The model-choice step already had a guard against this: a replacement must be cheaper before any other lever is used. The fix moved that rule into one function, `cheaperAsIs()`, that both steps now use.

The lesson was that "it adds up" is a weak test. Two wrong numbers can add up to a right one.

## 2. A decision reversed

TODO(ishaan)

<!-- Use a real one. A customer conversation that changes the product is the strongest answer. -->

## 3. How the intake prompt evolved

TODO(ishaan)

<!-- Needs real runs with GROQ_API_KEY. PROMPTS.md has four inputs to try. Show the input, the bad output, and the change. -->

## 4. How I used AI coding tools

<!-- TODO(ishaan): draft from the build record. Correct anything that is not true, and complete the last paragraph. -->

I used Claude Code, heavily. On 22 December it wrote most of the application code and tests, looked up the prices and benchmark scores, and produced first drafts of the documents, including drafts of answers in this file. Most of the build landed that day, which is why the commits are bunched together.

It did not write the customer conversations, my hours in the build log or the self-ratings.

Inside the product, AI is kept away from anything that has to be right. The LLM only turns a description into form fields. Code checks its output against a schema, and does not believe it when it says the user "stated" a number that is not in the text. Prices, tiers and savings are ordinary code.

It was wrong more than once. The clearest case was the routing bug in question 1: its first engine showed a loss that another lever hid. A test caught that, not a read-through. Another was the sales message. On a report with about $100,000 a year in savings, its first version announced that Meterline could take "another $2.91 a month off". The arithmetic was correct and the message was absurd. It only showed up when looking at the finished page. Now the page leads with that figure only when it is at least $50.

TODO(ishaan): what you checked yourself, and what you would not trust it with next time.

## 5. Self-rating

TODO(ishaan): discipline, code quality, design sense, problem-solving and product thinking, each 1 to 10 with one sentence.
