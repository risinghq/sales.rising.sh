import {
  DEMO_LIMITS,
  type DemoMessage,
  type DemoProduct,
  type DemoPromotion,
  type DemoRequest,
} from "@vendeya/types";
import { parseRule, RefusedField, whole } from "../promotions/parse.ts";

type Fields = Record<string, unknown>;

function fields(value: unknown, name: string): Fields {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new RefusedField(`${name} must be an object`);
  }
  return value as Fields;
}

function text(body: Fields, field: string, most: number): string {
  const value = body[field];
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (trimmed === "" || trimmed.length > most) {
    throw new RefusedField(`${field} must be 1 to ${most} characters`);
  }
  return trimmed;
}

function list(body: Fields, field: string, most: number): unknown[] {
  const value = body[field];
  if (!Array.isArray(value) || value.length === 0 || value.length > most) {
    throw new RefusedField(`${field} must be a list of 1 to ${most}`);
  }
  return value;
}

function product(value: unknown): DemoProduct {
  const body = fields(value, "product");
  return {
    // A line break in a name could pass for another line of the prompt.
    name: text(body, "name", DEMO_LIMITS.nameLength).replace(/\s+/g, " "),
    price_cents: whole(body, "price_cents", 1, DEMO_LIMITS.priceCents),
    stock: whole(body, "stock", 0, DEMO_LIMITS.units),
  };
}

function promotion(value: unknown, products: number): DemoPromotion | null {
  if (value === null || value === undefined) return null;

  const body = fields(value, "promotion");
  return {
    rule: parseRule(fields(body.rule, "rule")),
    product: whole(body, "product", 0, products - 1),
  };
}

function message(value: unknown): DemoMessage {
  const body = fields(value, "message");
  if (body.from !== "customer" && body.from !== "assistant") {
    throw new RefusedField("from must be customer or assistant");
  }
  // The assistant's own earlier answers can be longer than what a visitor types.
  const most = DEMO_LIMITS.textLength * (body.from === "assistant" ? 5 : 1);
  return { from: body.from, text: text(body, "text", most) };
}

/** The demo a visitor asks for, or the reason the body is refused. */
export function parseDemo(body: Fields): DemoRequest | string {
  try {
    const shop = text(body, "shop", DEMO_LIMITS.shopLength);
    const products = list(body, "products", DEMO_LIMITS.products).map(product);
    const messages = list(body, "messages", DEMO_LIMITS.messages).map(message);

    if (messages.at(-1)?.from !== "customer") {
      return "the last message must be the customer's";
    }
    return {
      shop: shop.replace(/\s+/g, " "),
      products,
      promotion: promotion(body.promotion, products.length),
      messages,
    };
  } catch (error) {
    if (error instanceof RefusedField) return error.message;
    throw error;
  }
}
