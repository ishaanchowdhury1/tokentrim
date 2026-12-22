# Pricing sources

Generated from `lib/catalog.ts`, the file the cost engine reads. A test fails if this page is out of date.
All prices are US dollars at standard (non-priority) list rates.

## OpenAI

- GPT-6.3 Astra (`gpt-6.3-astra`): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: write $10.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Above 272,000 input tokens: input $16.00 / output $60.00 per 1M tokens
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Above 272,000 input tokens: input $4.00 / output $15.00 per 1M tokens
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Above 272,000 input tokens: input $2.00 / output $7.50 per 1M tokens
- GPT-6 Luna (`gpt-6-luna`): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Above 272,000 input tokens: input $0.20 / output $0.75 per 1M tokens
- GPT-5.5 (`gpt-5.5`): input $5.00 / output $30.00 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.5 — checked 2026-12-22
  - Prompt caching: write $5.00 / read $0.50 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.5 — checked 2026-12-22
- GPT-5.4 (`gpt-5.4`): input $2.50 / output $15.00 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.4 — checked 2026-12-22
  - Prompt caching: write $2.50 / read $0.25 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.4 — checked 2026-12-22
- GPT-4.1 (`gpt-4.1`): input $2.00 / output $8.00 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4.1 — checked 2026-12-22
  - Prompt caching: write $2.00 / read $0.50 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4.1 — checked 2026-12-22
- GPT-4.1 mini (`gpt-4.1-mini`): input $0.40 / output $1.60 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4.1-mini — checked 2026-12-22
  - Prompt caching: write $0.40 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4.1-mini — checked 2026-12-22
- Batch: 50% off, listed per model for the GPT-6 models. We assume the same 50% for the older GPT models
- Cache writes: 1.25x input (30-minute cache) for GPT-6 models

## Anthropic

- Claude Fable 5.2 (`claude-fable-5-2`): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.6 (`claude-opus-5-6`): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.6 (`claude-sonnet-5-6`): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Above 100,000 input tokens: input $0.50 / output $2.50 per 1M tokens
- Claude Opus 5 (`claude-opus-5`): input $5.00 / output $25.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $6.25 / read $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6 (`claude-sonnet-4-6`): input $3.00 / output $15.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $3.75 / read $0.30 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5 (`claude-haiku-4-5`): input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: write $1.25 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Batch: 50% off, listed per model
- Cache writes: 1.25x input (5-minute cache)

## Google Gemini

- Gemini 4 Carbon (`gemini-4-carbon`): input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: write $5.00 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Cache writes are priced at 1.25x input, which Google starts charging on 12 January 2027. Until then they cost 1x.
- Gemini 4 Neon (`gemini-4-neon`): input $3.00 / output $15.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: write $3.75 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Cache writes are priced at 1.25x input, which Google starts charging on 12 January 2027. Until then they cost 1x.
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: write $1.875 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Cache writes are priced at 1.25x input, which Google starts charging on 12 January 2027. Until then they cost 1x.
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: write $0.30 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Explicit cache storage ($1.00 per 1M tokens per hour) is not modelled.
- Batch: 50% off, listed per model on the pricing page

## Mistral

- Mistral Large 4 (`mistral-large-4-0`): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
  - Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
- Mistral 5 Flash (`mistral-5-flash`): input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
  - Prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
- Mistral 5 Nano (`mistral-5-nano`): input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
  - Prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
- Ministral 3 3B (`ministral-3-3b-25-12`): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing.md — checked 2026-12-22
  - Prompt caching: no cached price listed, so no caching saving is shown
- Batch: 50% off list price — https://mistral.ai/cloud/inference/

## DeepSeek

- DeepSeek V4 Pro (`deepseek-v4-pro`): input $0.7975 / output $2.3925 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing.md — checked 2026-12-22
  - Prompt caching: write $0.7975 / read $0.0266 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing.md — checked 2026-12-22
  - Off-peak list price: input $0.66, output $1.98, cache hit $0.022; peak is double. We use the average over a week of even traffic. No batch API, so work that can wait is priced off-peak.
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.1812 / output $0.725 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing.md — checked 2026-12-22
  - Prompt caching: write $0.1812 / read $0.0036 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing.md — checked 2026-12-22
  - Off-peak list price: input $0.15, output $0.6, cache hit $0.003; peak is double. We use the average over a week of even traffic. No batch API, so work that can wait is priced off-peak.
- No batch API is listed. Deferrable work is priced at the off-peak rate instead

## Groq (open-weight)

- Qwen3.8 27B on Groq (`qwen/qwen3.8-27b`): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models.md — checked 2026-12-22
  - Prompt caching: no cached price listed, so no caching saving is shown
- gpt-oss-120b on Groq (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models.md — checked 2026-12-22
  - Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models.md — checked 2026-12-22
- gpt-oss-20b on Groq (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models.md — checked 2026-12-22
  - Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models.md — checked 2026-12-22
- Prompt caching: 50% off cached input on the gpt-oss models, no write fee, not combined with batch — https://console.groq.com/docs/prompt-caching
- Batch: 50% off — https://console.groq.com/docs/batch
