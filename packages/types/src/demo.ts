import type { PromotionRule } from "./promotions.ts";

/** The public demo: a visitor talks to the assistant of a sample shop. */
export type DemoRequest = {
  shop: string;
  products: DemoProduct[];
  promotion: DemoPromotion | null;
  /** The whole chat, oldest first. The last message is the customer's. */
  messages: DemoMessage[];
};

/** One thing the sample shop sells, as the visitor left it on the page. */
export type DemoProduct = { name: string; price_cents: number; stock: number };

/** `product` is a position in `products`. */
export type DemoPromotion = { rule: PromotionRule; product: number };

export type DemoMessage = { from: "customer" | "assistant"; text: string };

export type DemoOrder = {
  lines: { name: string; units: number; total_cents: number }[];
  /** What the customer said, or null when they pick it up. */
  address: string | null;
  delivery_cents: number;
  discount_cents: number;
  total_cents: number;
};

/** `order` is there when the customer's last message closed the sale. */
export type DemoAnswer = { reply: string; order: DemoOrder | null };

export const DEMO_LIMITS = {
  products: 6,
  messages: 20,
  shopLength: 40,
  nameLength: 60,
  textLength: 300,
  units: 999,
  priceCents: 10_000_000,
} as const;

/** The sample shop sends anywhere in Lima for one price. */
export const DEMO_DELIVERY_CENTS = 1000;
