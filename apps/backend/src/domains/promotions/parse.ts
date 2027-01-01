import type { Promotion, PromotionRule } from "@vendeya/types";
import { isLimaDate } from "../../db/query.ts";

/** Most units one promotion can ask for. */
const MAX_UNITS = 1000;

/** What a business chooses of a promotion, without its id and date. */
export type PromotionFields = PromotionRule &
  Omit<Promotion, keyof PromotionRule | "id" | "created_at">;

export class RefusedField extends Error {}

export function whole(
  body: Record<string, unknown>,
  field: string,
  least: number,
  most: number,
): number {
  const value = body[field];
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < least ||
    value > most
  ) {
    throw new RefusedField(
      `${field} must be a whole number from ${least} to ${most}`,
    );
  }
  return value;
}

export function parseRule(body: Record<string, unknown>): PromotionRule {
  switch (body.kind) {
    case "percent":
      return {
        kind: "percent",
        units: whole(body, "units", 1, MAX_UNITS),
        percent: whole(body, "percent", 1, 99),
      };
    case "bundle":
      return {
        kind: "bundle",
        units: whole(body, "units", 2, MAX_UNITS),
        price_cents: whole(body, "price_cents", 1, 1_000_000_000),
      };
    case "take_pay": {
      const units = whole(body, "units", 2, MAX_UNITS);
      return {
        kind: "take_pay",
        units,
        pay_units: whole(body, "pay_units", 1, units - 1),
      };
    }
    default:
      throw new RefusedField("kind must be percent, bundle or take_pay");
  }
}

function date(body: Record<string, unknown>, field: string): string | null {
  const value = body[field] ?? null;
  if (value === null) return null;
  if (typeof value !== "string" || !isLimaDate(value)) {
    throw new RefusedField(`${field} must be a date YYYY-MM-DD or null`);
  }
  return value;
}

function parseReach(
  body: Record<string, unknown>,
): Pick<Promotion, "covers_all" | "product_ids"> {
  if (body.covers_all === true) return { covers_all: true, product_ids: [] };

  const ids = body.product_ids;
  if (
    !Array.isArray(ids) ||
    !ids.every((id): id is string => typeof id === "string")
  ) {
    throw new RefusedField(
      "product_ids must be a list of ids unless covers_all is true",
    );
  }
  return { covers_all: false, product_ids: [...new Set(ids)] };
}

/** The fields of a whole promotion, or the reason the body is refused. */
export function parsePromotion(
  body: Record<string, unknown>,
): PromotionFields | string {
  try {
    const starts_on = date(body, "starts_on");
    const ends_on = date(body, "ends_on");
    if (starts_on && ends_on && ends_on < starts_on) {
      return "ends_on must not be before starts_on";
    }

    const is_active = body.is_active ?? true;
    if (typeof is_active !== "boolean") return "is_active must be a boolean";

    return {
      ...parseRule(body),
      ...parseReach(body),
      starts_on,
      ends_on,
      is_active,
    };
  } catch (error) {
    if (error instanceof RefusedField) return error.message;
    throw error;
  }
}
