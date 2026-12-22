const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const count = new Intl.NumberFormat("en-US");

/** Dollars, with cents only below $100 where they matter. */
export const usd = (n: number): string => (Math.abs(n) < 100 ? cents : whole).format(Math.abs(n) < 0.005 ? 0 : n);
/** A price per 1M tokens. These run to fractions of a cent, so up to four decimals are kept. */
export function price(n: number): string {
  const decimals = [2, 3].find((d) => Math.abs(Number(n.toFixed(d)) - n) < 1e-9) ?? 4;
  return `$${n.toFixed(decimals)}`;
}
export const num = (n: number): string => count.format(n);
export const percent = (fraction: number): string => `${Math.round(fraction * 100)}%`;
