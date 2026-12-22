# Retro

<!-- TODO(ishaan): answer in your own words, 150 to 400 words each. The notes are facts from the build to work from. Delete them before submitting. -->

## 1. The hardest bug

TODO(ishaan)

<!-- Notes: a test over every model, task and quality combination failed with a lever at -$3.84. The totals were right. Printing the failing case showed one input: Ministral 3 3B, classification, "good enough", 80% repeated prefix. Routing had picked GPT-6 Luna by its final price after caching, but Luna costs more before caching. So routing showed a loss and caching an inflated gain. Fix in lib/optimise.ts: cheaperAsIs() now applies the same "cheaper before other levers" rule to both model choice and routing. -->

## 2. A decision reversed

TODO(ishaan)

<!-- Use a real one. A customer conversation that changes the product is the strongest answer. -->

## 3. How the intake prompt evolved

TODO(ishaan)

<!-- Needs real runs with GROQ_API_KEY. PROMPTS.md has four inputs to try. Show the input, the bad output, and the change. -->

## 4. How I used AI coding tools

TODO(ishaan)

<!-- Notes: on 22 December Claude wrote most of the code, tests and first drafts of the documents, and looked up the prices and benchmark scores. Say this plainly; the brief allows it and asks for it. One time it was wrong: the routing bug above. Another: its first call-to-action offered "$2.91 a month off" on a $100,000 saving. Add what you checked yourself, such as opening the pricing pages. -->

## 5. Self-rating

TODO(ishaan): discipline, code quality, design sense, problem-solving and product thinking, each 1 to 10 with one sentence.
