/// <reference types="bun" />

import { describe, expect, it } from "bun:test";
import type { StockRow } from "@vendeya/types";
import {
  promotionBody,
  promotionDraft,
  promotionExample,
  promotionProblems,
} from "./promotion-draft.ts";

const POLO: StockRow = {
  variant_id: "v1",
  sku: "POLO-M",
  variant_name: "M",
  product_id: "p1",
  product_name: "Polo",
  price_cents: 5000,
  is_active: 1,
  on_hand: 3,
  reserved: 0,
  available: 3,
};

const pack = {
  ...promotionDraft(null),
  kind: "bundle" as const,
  units: 2,
  price: "80",
  productIds: ["p1"],
};

describe("a promotion's form", () => {
  it("shows what one product costs with it", () => {
    expect(promotionExample(pack, [POLO])).toEqual({
      text: "2 × Polo · M: S/ 80.00 en vez de S/ 100.00.",
      warns: false,
    });
  });

  it("warns when the pack costs more than the units apart", () => {
    expect(promotionExample({ ...pack, price: "120" }, [POLO])).toEqual({
      text: "2 × Polo · M ya cuesta S/ 100.00. Con «2 por S/ 120» nadie ahorra.",
      warns: true,
    });
  });

  it("warns about the product that loses more than half its price", () => {
    const jacket = {
      ...POLO,
      variant_id: "v2",
      product_id: "p2",
      product_name: "Casaca",
      price_cents: 19000,
    };
    expect(
      promotionExample({ ...pack, coversAll: true }, [POLO, jacket]),
    ).toEqual({
      text: "2 × Casaca · M: S/ 80.00 en vez de S/ 380.00. Es menos de la mitad: revisa el precio y los productos.",
      warns: true,
    });
  });

  it("names each field that stops it", () => {
    const empty = promotionDraft(null);
    expect(Object.keys(promotionProblems(empty))).toEqual([
      "percent",
      "products",
    ]);
    expect(
      promotionProblems({
        ...pack,
        kind: "take_pay",
        payUnits: 2,
        startsOn: "2027-02-10",
        endsOn: "2027-02-01",
      }),
    ).toEqual({
      payUnits: "Tiene que ser menos de lo que se lleva",
      endsOn: "Termina antes de empezar",
    });
    expect(promotionProblems(pack)).toEqual({});
  });

  it("sends the fields of its kind, and a saved one opens as it was sent", () => {
    const body = promotionBody(pack);
    expect(body).toEqual({
      kind: "bundle",
      units: 2,
      price_cents: 8000,
      covers_all: false,
      product_ids: ["p1"],
      starts_on: null,
      ends_on: null,
      is_active: true,
    });
    expect(
      promotionBody(promotionDraft({ ...body!, id: "x", created_at: 0 })),
    ).toEqual(body);
  });
});
