import { describe, expect, test } from "bun:test";
import { sampleAnswer, type SampleRow } from "./sample-answer.js";
import { SHOP_TYPES } from "./shop-types.js";

const RED: SampleRow = {
  id: "red",
  productId: "polo",
  name: "Polo rojo en talla M",
  priceCents: 90_00,
  stock: 3,
};
const BLUE: SampleRow = { ...RED, id: "blue", name: "Polo azul en talla M" };
const PACK = {
  rule: { kind: "bundle", units: 2, price_cents: 160_00 },
  productId: "polo",
} as const;

const ask = (units: number, red: Partial<SampleRow> = {}, promotion = true) =>
  sampleAnswer(
    { text: "", wants: { rowId: "red", units }, insteadId: "blue" },
    [{ ...RED, ...red }, BLUE],
    promotion ? PACK : null,
  );

describe("the sample answer", () => {
  test("takes the promotion off once the order reaches it", () => {
    expect(ask(2).text).toContain("160.00");
    expect(ask(2).text).toContain("ahorras S/\u00a020.00");
    expect(ask(2, {}, false).text).toContain("180.00");
  });

  test("mentions the promotion to who asks for fewer units", () => {
    expect(ask(1).text).toContain("2 por S/");
    expect(ask(1, {}, false).text).not.toContain("promoción");
  });

  test("never offers more units than the stock", () => {
    expect(ask(2, { stock: 1 }).text).toContain("solo me queda 1");
  });

  test("offers the other variant and records the miss at zero stock", () => {
    const { text, effect } = ask(1, { stock: 0 });

    expect(text).toContain("no me queda Polo rojo");
    expect(text).toContain("Polo azul");
    expect(effect).toContain("Te lo piden");
  });
});

test("every question of every page names rows of its own catalog", () => {
  for (const { questions, rows, promotion } of SHOP_TYPES) {
    const ids = rows.map(({ id }) => id);
    for (const { wants, insteadId } of questions) {
      expect(ids).toContain(insteadId);
      if ("rowId" in wants) expect(ids).toContain(wants.rowId);
    }
    expect(rows.map(({ productId }) => productId)).toContain(
      promotion.productId,
    );
  }
});
