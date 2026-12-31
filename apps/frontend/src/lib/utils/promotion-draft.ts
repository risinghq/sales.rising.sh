import {
  covers,
  describeRule,
  discounts,
  type Promotion,
  type PromotionKind,
  type PromotionRule,
  type StockRow,
} from "@vendeya/types";
import { formatCents, centsInput, parseCents } from "./money.js";
import { variantLabel } from "./stock.js";

/** The form of a promotion. Each kind reads its own fields. */
export type PromotionDraft = {
  kind: PromotionKind;
  /** Null while its field is empty, as for the other numbers. */
  units: number | null;
  percent: number | null;
  price: string;
  payUnits: number | null;
  coversAll: boolean;
  productIds: string[];
  startsOn: string | null;
  endsOn: string | null;
  isActive: boolean;
};

export type PromotionProblems = Partial<
  Record<
    "units" | "percent" | "price" | "payUnits" | "products" | "endsOn",
    string
  >
>;

/** The units a kind starts with, since a pack of one is no pack. */
export const FIRST_UNITS: Record<PromotionKind, number> = {
  percent: 1,
  bundle: 2,
  take_pay: 3,
};

export function promotionDraft(saved: Promotion | null): PromotionDraft {
  const kind = saved?.kind ?? "percent";
  return {
    kind,
    units: saved?.units ?? FIRST_UNITS[kind],
    percent: saved?.kind === "percent" ? saved.percent : null,
    price: saved?.kind === "bundle" ? centsInput(saved.price_cents) : "",
    payUnits: saved?.kind === "take_pay" ? saved.pay_units : 2,
    coversAll: saved?.covers_all ?? false,
    productIds: saved?.product_ids ?? [],
    startsOn: saved?.starts_on ?? null,
    endsOn: saved?.ends_on ?? null,
    isActive: saved?.is_active ?? true,
  };
}

const isWhole = (value: number | null, least: number): value is number =>
  value !== null && Number.isInteger(value) && value >= least;

/** The rule the form describes, or null until its numbers make one. */
export function draftRule(draft: PromotionDraft): PromotionRule | null {
  const { kind, units, percent, payUnits } = draft;
  if (!isWhole(units, kind === "percent" ? 1 : 2)) return null;

  switch (kind) {
    case "percent":
      return isWhole(percent, 1) && percent < 100
        ? { kind, units, percent }
        : null;
    case "bundle": {
      const cents = parseCents(draft.price);
      return cents ? { kind, units, price_cents: cents } : null;
    }
    case "take_pay":
      return isWhole(payUnits, 1) && payUnits < units
        ? { kind, units, pay_units: payUnits }
        : null;
  }
}

export function promotionProblems(draft: PromotionDraft): PromotionProblems {
  const problems: PromotionProblems = {};
  const { kind, units, percent, payUnits } = draft;
  const least = kind === "percent" ? 1 : 2;

  if (!isWhole(units, least))
    problems.units = `Escribe un número desde ${least}`;
  if (kind === "percent" && (!isWhole(percent, 1) || percent > 99))
    problems.percent = "Escribe un número del 1 al 99";
  if (kind === "bundle" && !parseCents(draft.price))
    problems.price = "Escribe un monto, por ejemplo 80.00";
  if (
    kind === "take_pay" &&
    (!isWhole(payUnits, 1) || (units !== null && payUnits >= units))
  )
    problems.payUnits = "Tiene que ser menos de lo que se lleva";

  if (!draft.coversAll && draft.productIds.length === 0)
    problems.products = "Elige al menos un producto";
  if (draft.startsOn && draft.endsOn && draft.endsOn < draft.startsOn)
    problems.endsOn = "Termina antes de empezar";
  return problems;
}

/** The `POST /api/promotions` body, or null until the rule is complete. */
export function promotionBody(draft: PromotionDraft) {
  const rule = draftRule(draft);
  return (
    rule && {
      ...rule,
      covers_all: draft.coversAll,
      product_ids: draft.coversAll ? [] : draft.productIds,
      starts_on: draft.startsOn,
      ends_on: draft.endsOn,
      is_active: draft.isActive,
    }
  );
}

/** The promotion at work on one product, so its writer can check the sums. */
export type PromotionExample = { text: string; warns: boolean };

/**
 * What one covered product costs with the draft, or null while there is no
 * rule or no product to price. It shows the first the promotion makes
 * cheaper.
 */
export function promotionExample(
  draft: PromotionDraft,
  stock: StockRow[],
): PromotionExample | null {
  const body = promotionBody(draft);
  if (!body) return null;

  const promotion: Promotion = { ...body, id: "", created_at: 0 };
  const priced = stock
    .filter((row) => row.is_active && covers(promotion, row.product_id))
    .map((row) => {
      const line = {
        productId: row.product_id,
        unitPriceCents: row.price_cents,
        quantity: body.units,
      };
      const [discount] = discounts([line], [promotion]);
      return { row, saved: discount?.cents ?? 0 };
    });

  const [first] = priced;
  if (!first) return null;

  // The product that loses the most is where a mistyped price shows.
  const share = ({ row, saved }: typeof first) =>
    saved / (row.price_cents || 1);
  const { row, saved } = priced.reduce((most, next) =>
    share(next) > share(most) ? next : most,
  );
  const full = row.price_cents * body.units;
  const item = `${body.units} × ${variantLabel(row)}`;
  if (saved === 0) {
    return {
      text: `${item} ya cuesta S/ ${formatCents(full)}. Con «${describeRule(body)}» nadie ahorra.`,
      warns: true,
    };
  }

  const text = `${item}: S/ ${formatCents(full - saved)} en vez de S/ ${formatCents(full)}.`;
  return saved > full / 2
    ? {
        text: `${text} Es menos de la mitad: revisa el precio y los productos.`,
        warns: true,
      }
    : { text, warns: false };
}
