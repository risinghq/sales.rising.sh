import { formatCents } from "../../utils/money.ts";
import { pluralize } from "../../utils/formatters.ts";

export const count = (n: number) => n.toLocaleString("es-PE");

export const counted = (n: number, one: string, many: string) =>
  `${count(n)} ${pluralize(n, one, many)}`;

export const soles = (cents: number) => `S/ ${formatCents(cents)}`;

/** A share of a dollar keeps four decimals, since a day's calls cost cents. */
export const dollars = (amount: number) =>
  `US$ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: amount < 1 ? 4 : 2,
  })}`;
