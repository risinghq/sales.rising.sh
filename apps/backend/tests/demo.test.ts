/**
 * A visitor chats with a sample shop on the public pages. The shop prices and
 * checks the order, and the day's answers stop before the businesses' do.
 */

import { env } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DemoAnswer, DemoRequest } from "@vendeya/types";

import { DEMO_DAILY_ANSWERS } from "../src/domains/demo/usage.ts";
import { app } from "../src/index.ts";
import { getOne, run } from "./helpers/db.ts";
import { CALL_NEURONS, type FakeModel, fakeModel } from "./helpers/model.ts";

const POLO = { name: "Polo rojo talla M", price_cents: 8990, stock: 3 };
const SHOP: DemoRequest = {
  shop: "Tienda Aurora",
  products: [POLO, { name: "Casaca denim", price_cents: 18990, stock: 0 }],
  promotion: { rule: { kind: "take_pay", units: 3, pay_units: 2 }, product: 0 },
  messages: [{ from: "customer", text: "¿Tienes el polo rojo?" }],
};

const ask = (body: unknown, visitor: string = crypto.randomUUID()) =>
  app.request("/api/demo", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "cf-connecting-ip": visitor,
    },
    body: JSON.stringify(body),
  });

const answer = async (body: unknown): Promise<DemoAnswer> =>
  (await ask(body)).json();

const usedToday = () =>
  getOne<{ answers: number; neurons: number }>(
    "SELECT answers, neurons FROM demo_usage WHERE day = date('now')",
  );

let model: FakeModel;

beforeEach(async () => {
  await run("DELETE FROM demo_usage");
  model = fakeModel();
});

afterEach(() => model.restore());

describe("the chat", () => {
  it("answers from the visitor's catalog and counts what it cost", async () => {
    model.says("Sí, me quedan **3**.");

    expect(await answer(SHOP)).toEqual({
      reply: "Sí, me quedan *3*.",
      order: null,
    });
    expect(model.requests[0]!.messages[0]!.content).toContain(
      "1. Polo rojo talla M: S/ 89.90, 3 units, promotion: 3x2",
    );
    expect(await usedToday()).toEqual({ answers: 1, neurons: CALL_NEURONS });
  });

  it.each([
    ["no products", { products: [] }],
    ["a price of zero", { products: [{ ...POLO, price_cents: 0 }] }],
    [
      "a promotion on a product it lacks",
      { promotion: { ...SHOP.promotion, product: 2 } },
    ],
    [
      "a last message of the assistant",
      { messages: [{ from: "assistant", text: "Hola" }] },
    ],
    [
      "a very long message",
      { messages: [{ from: "customer", text: "a".repeat(301) }] },
    ],
  ])("refuses %s without asking the model", async (_, change) => {
    expect((await ask({ ...SHOP, ...change })).status).toBe(400);
    expect(model.requests).toHaveLength(0);
  });
});

describe("an order", () => {
  const orders = (args: Record<string, unknown>) =>
    model.calls({ name: "take_order", arguments: args });

  it("is priced by the shop, with its promotion and delivery", async () => {
    orders({
      items: [{ product: 1, units: 3 }],
      handover: "delivery",
      address: "Av. Larco 120",
    });

    const { reply, order } = await answer(SHOP);

    expect(order).toEqual({
      lines: [{ name: "Polo rojo talla M", units: 3, total_cents: 17980 }],
      address: "Av. Larco 120",
      delivery_cents: 1000,
      discount_cents: 8990,
      total_cents: 18980,
    });
    expect(reply).toContain("*Total: S/ 189.80*");
  });

  it("charges no delivery for a pickup, whatever address comes with it", async () => {
    orders({
      items: [{ product: 1, units: 1 }],
      handover: "pickup",
      address: "pickup",
    });

    expect((await answer(SHOP)).order).toMatchObject({
      address: null,
      delivery_cents: 0,
      total_cents: 8990,
    });
  });

  it("waits for the address of a delivery", async () => {
    orders({ items: [{ product: 1, units: 1 }], handover: "delivery" });

    expect(await answer(SHOP)).toEqual({
      reply: "¿A qué dirección te lo envío?",
      order: null,
    });
  });

  it.each([
    ["more units than there are", { product: 1, units: 4 }, "solo me quedan 3"],
    [
      "a sold-out product",
      { product: 2, units: 1 },
      "no me queda Casaca denim",
    ],
    ["a product it does not sell", { product: 9, units: 1 }, "¿Qué producto"],
  ])("is not taken for %s", async (_, item, says) => {
    orders({ items: [item], handover: "pickup" });

    const { reply, order } = await answer(SHOP);

    expect(order).toBeNull();
    expect(reply).toContain(says);
  });
});

describe("the limits", () => {
  const useToday = (answers: number, neurons: number) =>
    run(
      "INSERT INTO demo_usage (day, answers, neurons) VALUES (date('now'), ?, ?)",
      [answers, neurons],
    );

  it("stops at its own answers for the day", async () => {
    await useToday(DEMO_DAILY_ANSWERS - 1, 0);

    expect((await ask(SHOP)).status).toBe(200);
    expect((await ask(SHOP)).status).toBe(503);
  });

  it("stops when the platform's allowance is spent", async () => {
    await useToday(1, Number(env.AI_DAILY_NEURONS));

    const response = await ask(SHOP);

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ code: "demo_paused" });
    expect(model.requests).toHaveLength(0);
  });

  it("slows one visitor down without touching another", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 13; i++) {
      statuses.push((await ask(SHOP, "first")).status);
    }

    expect(statuses.at(-1)).toBe(429);
    expect((await ask(SHOP, "second")).status).toBe(200);
  });

  it("says so when the model fails", async () => {
    model.fails();

    expect((await ask(SHOP)).status).toBe(502);
  });
});
