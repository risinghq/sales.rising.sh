import type { ProductVariant } from "@vendeya/types";
import { parseCents } from "#lib/utils/money.js";

export type Prices = { price: string; cost: string };

export type VariantForm = Prices & {
  name: string;
  sku: string;
  isActive: boolean;
};

const amount = (cents: number | null) =>
  cents === null ? "" : (cents / 100).toFixed(2);

export function variantForm(variant?: ProductVariant): VariantForm {
  if (!variant)
    return { name: "", sku: "", price: "", cost: "", isActive: true };

  return {
    name: variant.name ?? "",
    sku: variant.sku,
    price: amount(variant.price_cents),
    cost: amount(variant.cost_cents),
    isActive: variant.is_active === 1,
  };
}

/** What is wrong with the amounts typed. The cost may stay empty. */
export function priceProblems({ price, cost }: Prices) {
  const problems: Partial<Prices> = {};

  if (parseCents(price) === null)
    problems.price = "Escribe un monto, como 49.90";
  if (cost.trim() && parseCents(cost) === null)
    problems.cost = "Escribe un monto, como 21.00";

  return problems;
}

/** The amounts as the API takes them. */
export function priceBody({ price, cost }: Prices) {
  return {
    price_cents: parseCents(price),
    cost_cents: cost.trim() ? parseCents(cost) : null,
  };
}
