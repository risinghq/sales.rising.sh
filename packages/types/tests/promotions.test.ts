/// <reference types="bun" />

import { describe, expect, it } from "bun:test";
import {
  describeRule,
  discounts,
  type PricedLine,
  type Promotion,
  type PromotionRule,
  promotionState,
} from "../src/index.ts";

/** A promotion on `products`, or on the whole catalog when none is given. */
function promotion(rule: PromotionRule, ...products: string[]): Promotion {
  return {
    ...rule,
    id: describeRule(rule),
    covers_all: products.length === 0,
    product_ids: products,
    starts_on: null,
    ends_on: null,
    is_active: true,
    created_at: 0,
  };
}

function line(
  productId: string | null,
  quantity: number,
  soles: number,
): PricedLine {
  return { productId, quantity, unitPriceCents: Math.round(soles * 100) };
}

const cents = (lines: PricedLine[], ...promotions: Promotion[]) =>
  discounts(lines, promotions).map((d) => d.cents);

const TWO_FOR_80 = { kind: "bundle", units: 2, price_cents: 80_00 } as const;
const THREE_FOR_TWO = { kind: "take_pay", units: 3, pay_units: 2 } as const;
const TEN_OFF = { kind: "percent", units: 1, percent: 10 } as const;

describe("a percentage", () => {
  it("comes off every covered line and no other", () => {
    const lines = [line("polo", 2, 49.9), line("gorra", 1, 30)];
    expect(discounts(lines, [promotion(TEN_OFF, "polo")])).toEqual([
      { cents: 998, promotion: "10% menos" },
      { cents: 0, promotion: null },
    ]);
  });

  it("starts at its number of units, summed over the lines", () => {
    const from3 = promotion({ kind: "percent", units: 3, percent: 20 });
    expect(cents([line("polo", 1, 50), line("gorra", 1, 30)], from3)).toEqual([
      0, 0,
    ]);
    expect(cents([line("polo", 2, 50), line("gorra", 1, 30)], from3)).toEqual([
      2000, 600,
    ]);
  });
});

describe("a price by quantity", () => {
  it("applies to each full set and leaves the rest at its price", () => {
    expect(cents([line("polo", 5, 50)], promotion(TWO_FOR_80))).toEqual([4000]);
    expect(cents([line("polo", 1, 50)], promotion(TWO_FOR_80))).toEqual([0]);
  });

  it("splits what it saves over mixed lines without losing a cent", () => {
    const taken = cents(
      [line("polo", 1, 49.9), line("gorra", 1, 45.55)],
      promotion(TWO_FOR_80),
    );
    expect(taken[0]! + taken[1]!).toBe(95_45 - 80_00);
  });

  it("never makes the units dearer", () => {
    expect(cents([line("polo", 2, 30)], promotion(TWO_FOR_80))).toEqual([0]);
  });
});

describe("take some and pay fewer", () => {
  it("gives the cheapest unit of each set", () => {
    const lines = [line("polo", 2, 50), line("gorra", 1, 20)];
    expect(cents(lines, promotion(THREE_FOR_TWO))).toEqual([0, 2000]);
    expect(cents([line("polo", 7, 50)], promotion(THREE_FOR_TWO))).toEqual([
      10000,
    ]);
  });
});

describe("several promotions", () => {
  it("give each line the one that saves more, never both", () => {
    const small = [line("polo", 2, 45)];
    const [taken] = discounts(small, [
      promotion(TEN_OFF),
      promotion(TWO_FOR_80),
    ]);
    expect(taken).toEqual({ cents: 1000, promotion: "2 por S/ 80" });

    const half = promotion({ kind: "percent", units: 1, percent: 50 });
    const [better] = discounts(small, [half, promotion(TWO_FOR_80)]);
    expect(better).toEqual({ cents: 4500, promotion: "50% menos" });
  });

  it("do not count one line in two sets", () => {
    const lines = [line("polo", 2, 50), line("gorra", 1, 50)];
    const taken = discounts(lines, [
      promotion(TWO_FOR_80, "polo"),
      promotion(THREE_FOR_TWO),
    ]);
    expect(taken.map((d) => d.cents)).toEqual([0, 5000]);
    expect(taken.every((d) => d.promotion === "3x2")).toBe(true);
  });
});

it("leaves a line without a product alone", () => {
  expect(cents([line(null, 3, 50)], promotion(TEN_OFF))).toEqual([0]);
});

it("runs from its first day through its last", () => {
  const july = {
    is_active: true,
    starts_on: "2027-07-01",
    ends_on: "2027-07-31",
  };
  expect(promotionState(july, "2027-06-30")).toBe("scheduled");
  expect(promotionState(july, "2027-07-01")).toBe("active");
  expect(promotionState(july, "2027-07-31")).toBe("active");
  expect(promotionState(july, "2027-08-01")).toBe("ended");
  expect(promotionState({ ...july, is_active: false }, "2027-07-15")).toBe(
    "paused",
  );
});
