/// <reference types="bun" />

import { describe, expect, it } from "bun:test";
import { movementBody, type MovementDraft, movementProblems } from "./stock.ts";

const draft: MovementDraft = {
  variantId: "polo-m",
  change: "receive",
  quantity: 3,
  locationId: null,
  note: " ",
};
const store = { id: "store", tenant_id: "t", name: "Tienda", created_at: 0 };
const depot = { ...store, id: "depot", name: "Almacén" };

describe("a stock movement", () => {
  it("sends units taken away as a negative adjustment", () => {
    expect(movementBody({ ...draft, change: "remove" })).toMatchObject({
      kind: "adjust",
      quantity: -3,
      note: null,
    });
    expect(movementBody({ ...draft, change: "add" })).toMatchObject({
      kind: "adjust",
      quantity: 3,
    });
  });

  it("asks for the location only when there is a choice", () => {
    expect(movementProblems(draft, [store])).toEqual({});
    expect(movementProblems(draft, [store, depot])).toHaveProperty(
      "locationId",
    );
  });

  it("refuses an empty, zero or partial quantity", () => {
    for (const quantity of [null, 0, 1.5])
      expect(movementProblems({ ...draft, quantity }, [store])).toHaveProperty(
        "quantity",
      );
  });
});
