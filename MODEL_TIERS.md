# Model tiers

A tier is not an opinion about a model. It is a published score checked against a cutoff, in code (`lib/tiers.ts`). The user's quality requirement picks the lowest tier we may recommend:

| Requirement | Lowest tier allowed |
| --- | --- |
| Must stay frontier | Frontier |
| Good enough is fine | Strong |
| Cheapest that works | Basic |

## Sources

- [1] Artificial Analysis Intelligence Index: https://artificialanalysis.ai/leaderboards/models (checked 2026-12-22). Scores are for each model's highest listed reasoning effort.
- [2] LiveBench Coding and Terminal-Bench 4.1 (shared agent), as collected at https://llmleaderboard.com/coding (checked 2026-12-22). This is an aggregator, not the benchmarks' own sites.

## Which score decides which task

| Task | Score used | Frontier | Strong | Basic |
| --- | --- | --- | --- | --- |
| Chat, RAG / Q&A | Intelligence Index | 54+ | 33+ | 20+ |
| Classification / extraction, Summarisation | Intelligence Index | 47+ | 33+ | 20+ |
| Code generation | LiveBench Coding | 77%+ | 66%+ | 55%+ |
| Code generation, if there is no LiveBench score | Terminal-Bench 4.1 | 60%+ | 40%+ | 30%+ |
| Agentic / multi-step | Terminal-Bench 4.1 | 60%+ | 40%+ | 30%+ |

## Scores and tiers

<!-- generated:start -->
| Model | Intelligence Index [1] | LiveBench Coding [2] | Terminal-Bench 4.1 [2] |
| --- | --- | --- | --- |
| GPT-6.3 Astra | 61 | 88.6% | 66.7% |
| GPT-6.2 Sol | 54 | 77.8% | 60.1% |
| GPT-6.1 Terra | 47 | 77.7% | 56.6% |
| GPT-6 Luna | 24 | 58.1% | 12.6% |
| Claude Fable 5.2 | 62 | 79.2% | 61.6% |
| Claude Opus 5.6 | 65 | – | 73.2% |
| Claude Sonnet 5.6 | 59 | – | 62.6% |
| Claude Haiku 5.5 | 34 | 68.8% | 33.3% |
| Gemini 4 Carbon | – | 83.3% | 66.2% |
| Gemini 4 Neon | 59 | 79% | 65.2% |
| Gemini 4 Hydrogen | 50 | 68.6% | 56.1% |
| Gemini 3.5 Flash-Lite | – | – | – |
| Mistral Large 4 (preview) | 24 | 56% | 24.7% |
| Mistral 5 Flash (preview) | 37 | 66.3% | 44.4% |
| Mistral 5 Nano (preview) | 33 | 61.5% | 32.8% |
| Ministral 3 3B | – | – | – |
| DeepSeek V4 Pro | – | – | 14.1% |
| DeepSeek V4.1 Flash | 38 | 67.3% | 52.5% |
| Qwen3.8 27B on Groq (preview) | – | – | 5.6% |
| gpt-oss-120b on Groq | – | – | – |
| gpt-oss-20b on Groq | – | – | – |

### Resulting tiers

| Model | Chat | Classification / extraction | Summarisation | Code generation | RAG / Q&A | Agentic / multi-step |
| --- | --- | --- | --- | --- | --- | --- |
| GPT-6.3 Astra | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| GPT-6.2 Sol | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| GPT-6.1 Terra | Strong | Frontier | Frontier | Frontier | Strong | Strong |
| GPT-6 Luna | Basic | Basic | Basic | Basic | Basic | Too weak |
| Claude Fable 5.2 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Opus 5.6 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Sonnet 5.6 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Haiku 5.5 | Strong | Strong | Strong | Strong | Strong | Basic |
| Gemini 4 Carbon | Unrated | Unrated | Unrated | Frontier | Unrated | Frontier |
| Gemini 4 Neon | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Gemini 4 Hydrogen | Strong | Frontier | Frontier | Strong | Strong | Strong |
| Gemini 3.5 Flash-Lite | Unrated | Unrated | Unrated | Unrated | Unrated | Unrated |
| Mistral Large 4 | Basic | Basic | Basic | Basic | Basic | Too weak |
| Mistral 5 Flash | Strong | Strong | Strong | Strong | Strong | Strong |
| Mistral 5 Nano | Strong | Strong | Strong | Basic | Strong | Basic |
| Ministral 3 3B | Unrated | Unrated | Unrated | Unrated | Unrated | Unrated |
| DeepSeek V4 Pro | Unrated | Unrated | Unrated | Too weak | Unrated | Too weak |
| DeepSeek V4.1 Flash | Strong | Strong | Strong | Strong | Strong | Strong |
| Qwen3.8 27B on Groq | Unrated | Unrated | Unrated | Too weak | Unrated | Too weak |
| gpt-oss-120b on Groq | Unrated | Unrated | Unrated | Unrated | Unrated | Unrated |
| gpt-oss-20b on Groq | Unrated | Unrated | Unrated | Unrated | Unrated | Unrated |
<!-- generated:end -->

## Where we used judgment

- **The cutoffs.** No benchmark says where "good enough" starts. We placed cutoffs in natural gaps between scores, for example between 47 (GPT-6.1 Terra) and 38 (DeepSeek V4.1 Flash).
- **A lower frontier bar for classification and summarisation.** We believe these tasks reach their quality ceiling earlier, so GPT-6.1 Terra and Gemini 4 Hydrogen count as frontier there and only as strong for chat.
- **One general index for four tasks.** Chat, RAG, classification and summarisation all use the Intelligence Index, because we found no current public benchmark covering all of these models for each task. This is the weakest part of the method.
- **Unrated means never recommended.** Gemini 4 Carbon has no Intelligence Index score that we could find, so it is unrated for chat even though it codes well. The gpt-oss models, Gemini 3.5 Flash-Lite and Ministral 3 3B had no scores we could find at all. Users can still pick them as their current model.
- **Previews are shown but never picked**, because their price or behaviour can change without notice.
- **Scores at maximum effort flatter small models.** A team running Claude Haiku 5.5 at low effort will not see its index score of 34. The results page tells people to test with their own prompts.
