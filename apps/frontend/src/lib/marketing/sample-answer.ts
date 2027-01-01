import {
  describeRule,
  discounts,
  type Promotion,
  type PromotionRule,
} from "@vendeya/types";
import { formatCents } from "#lib/utils/money.js";

/** One variant of the sample catalog, as the visitor left it. */
export type SampleRow = {
  id: string;
  productId: string;
  /** The product and its variant. */
  name: string;
  priceCents: number;
  stock: number;
};

export type SampleQuestion = {
  text: string;
  /** What it asks for: a row and how many, or something the shop lacks. */
  wants: { rowId: string; units: number } | { missing: string };
  /** The row to offer when the wanted one cannot be sold. */
  insteadId: string;
};

export type SamplePromotion = { rule: PromotionRule; productId: string };

export type SampleAnswer = {
  text: string;
  /** What the shop finds in its dashboard afterwards. */
  effect: string;
};

const MISSED = "Lo anotó en “Te lo piden y no lo tienes”";

/** A row opens its name with a capital, which a sentence does not want. */
const inSentence = ({ name }: SampleRow) =>
  name.charAt(0).toLowerCase() + name.slice(1);

const soles = (cents: number) => `S/\u00a0${formatCents(cents)}`;

function asPromotion({ rule, productId }: SamplePromotion): Promotion {
  return {
    ...rule,
    id: "sample",
    covers_all: false,
    product_ids: [productId],
    starts_on: null,
    ends_on: null,
    is_active: true,
    created_at: 0,
  };
}

function refuse(opening: string, instead: SampleRow | undefined): SampleAnswer {
  const offer =
    instead && instead.stock > 0
      ? ` Sí tengo ${inSentence(instead)} a ${soles(instead.priceCents)}. ¿Te sirve?`
      : " ¿Buscas algo más?";
  return { text: opening + offer, effect: MISSED };
}

function sell(
  row: SampleRow,
  units: number,
  promotion: SamplePromotion | null,
): SampleAnswer {
  const line = {
    productId: row.productId,
    unitPriceCents: row.priceCents,
    quantity: units,
  };
  const [discount] = discounts(
    [line],
    promotion ? [asPromotion(promotion)] : [],
  );
  const total = row.priceCents * units - discount!.cents;
  const opening =
    units === 1
      ? `Sí, tengo ${inSentence(row)}. Cuesta ${soles(total)}`
      : `Sí, tengo ${units} de ${inSentence(row)}. Son ${soles(total)}`;

  if (discount!.promotion)
    return {
      text: `${opening} con la promoción ${discount!.promotion}: ahorras ${soles(discount!.cents)}. ¿Te tomo el pedido?`,
      effect: `Aplicó tu promoción ${discount!.promotion}`,
    };

  const isNearPromotion =
    promotion?.productId === row.productId && units < promotion.rule.units;
  return {
    text: `${opening}.${isNearPromotion ? ` También está la promoción ${describeRule(promotion.rule)}.` : ""} ¿Te tomo el pedido?`,
    effect: "Leyó el precio y el stock de tu catálogo",
  };
}

/**
 * How the assistant would answer a question from the catalog on the screen. The
 * words are fixed here and the model writes its own; the rules are the same:
 * prices and units from the catalog, discounts from the order's own function.
 */
export function sampleAnswer(
  { wants, insteadId }: SampleQuestion,
  rows: SampleRow[],
  promotion: SamplePromotion | null,
): SampleAnswer {
  const instead = rows.find(({ id }) => id === insteadId);
  if ("missing" in wants)
    return refuse(`Por ahora no vendemos ${wants.missing}.`, instead);

  const row = rows.find(({ id }) => id === wants.rowId)!;
  if (row.stock === 0)
    return refuse(`Por ahora no me queda ${inSentence(row)}.`, instead);
  if (row.stock < wants.units)
    return {
      text: `De ${inSentence(row)} solo me ${row.stock === 1 ? "queda 1" : `quedan ${row.stock}`}, a ${soles(row.priceCents)} por unidad. ¿Te sirve?`,
      effect: "No ofreció más unidades de las que tienes",
    };
  return sell(row, wants.units, promotion);
}
