import { formatPrice } from "./formatters.js";

export { parseCents } from "@vendeya/types";

/** People read units; the API sends cents. */
export function formatCents(cents: number | null): string {
  return cents === null ? "–" : formatPrice(cents / 100);
}

/** An amount as its field holds it, in the form `parseCents` reads back. */
export function centsInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
