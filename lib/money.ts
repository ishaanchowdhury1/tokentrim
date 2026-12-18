/** Cost in USD of `tokens` tokens at `pricePerMillion` USD per 1M tokens. */
export function tokenCost(tokens: number, pricePerMillion: number): number {
  if (tokens < 0 || pricePerMillion < 0) {
    throw new Error("tokens and price must be non-negative");
  }
  return (tokens / 1_000_000) * pricePerMillion;
}
