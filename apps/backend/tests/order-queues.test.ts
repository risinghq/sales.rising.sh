/**
 * The orders list hands out the work: each queue holds the orders that wait
 * for one step, its count matches its list, and a search finds an order by
 * what a customer says on the phone.
 */

import { beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import {
  ORDER_QUEUES,
  type OrderDetail,
  type OrderMetrics,
  type OrderPage,
  type OrderQueue,
  type OrderStatus,
  type Payment,
} from "@vendeya/types";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import orderRoutes from "../src/routes/orders.ts";
import {
  createMember,
  createTenantFixture,
  fileOrder,
  type TenantFixture,
} from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/orders", orderRoutes);
app.onError(errorHandler);

describe("the orders list", () => {
  let tenant: TenantFixture;
  let headers: Record<string, string>;

  async function call<T>(path: string, body?: unknown): Promise<T> {
    const response = await app.request(`/api/orders${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    expect(response.ok, await response.clone().text()).toBe(true);
    return (await response.json()) as T;
  }

  const numbersFor = async (query: string) =>
    (await call<OrderPage>(`?${query}`)).orders.map((order) => order.number);

  async function orderAt(
    steps: OrderStatus[],
    buyer: { phone: string; name: string },
  ): Promise<OrderDetail> {
    const order = await fileOrder(tenant.ref(buyer.phone), {
      name: buyer.name,
      amountCents: 10000,
    });
    for (const status of steps) {
      await call(`/${order.id}/transition`, { status });
    }
    return order;
  }

  async function pay(order: OrderDetail, cents: number): Promise<void> {
    const payment = await call<Payment>(`/${order.id}/payments`, {
      method_name: "Yape",
      amount_cents: cents,
    });
    await call(`/${order.id}/payments/${payment.id}/confirm`, {});
  }

  beforeEach(async () => {
    tenant = await createTenantFixture("order-queues");
    const { userId } = await createMember(tenant, "admin");
    const token = generateSessionToken();
    await createSession(token, userId, tenant.tenantId);
    headers = { Cookie: `session=${token}`, "X-Tenant-Id": tenant.tenantId };
  });

  describe("by queue", () => {
    let numbers: Record<string, number>;

    beforeEach(async () => {
      const buyer = { phone: "51987654321", name: "Ana Torres" };
      const placed = await orderAt([], buyer);
      const packedAndPaid = await orderAt(["confirmed", "packed"], buyer);
      const deliveredAndPartlyPaid = await orderAt(
        ["confirmed", "packed", "delivered"],
        buyer,
      );
      const cancelled = await orderAt(["cancelled"], buyer);

      await pay(packedAndPaid, 10000);
      await pay(deliveredAndPartlyPaid, 4000);

      numbers = {
        placed: placed.number,
        packedAndPaid: packedAndPaid.number,
        deliveredAndPartlyPaid: deliveredAndPartlyPaid.number,
        cancelled: cancelled.number,
      };
    });

    it.each<[OrderQueue, string[]]>([
      ["confirm", ["placed"]],
      ["dispatch", ["packedAndPaid"]],
      ["collect", ["deliveredAndPartlyPaid", "placed"]],
    ])("%s holds the orders that wait for it", async (queue, waiting) => {
      expect(await numbersFor(`queue=${queue}`)).toEqual(
        waiting.map((name) => numbers[name]),
      );
    });

    it("counts each queue as its list does", async () => {
      const { byQueue } = await call<OrderMetrics>("/metrics");

      for (const queue of ORDER_QUEUES) {
        const { total } = await call<OrderPage>(`?queue=${queue}`);
        expect(byQueue[queue], queue).toBe(total);
      }
    });

    it("counts every match, not only the page it answers with", async () => {
      const { orders, total } = await call<OrderPage>("?limit=1&offset=1");

      expect(orders).toHaveLength(1);
      expect(total).toBe(4);
    });

    it("refuses a queue it does not know", async () => {
      const response = await app.request("/api/orders?queue=later", {
        headers,
      });
      expect(response.status).toBe(400);
    });
  });

  it("counts zero in every queue of a business without orders", async () => {
    const { byQueue } = await call<OrderMetrics>("/metrics");
    expect(byQueue).toEqual({ confirm: 0, dispatch: 0, collect: 0 });
  });

  it("is searched by name, number and a phone typed in groups", async () => {
    const ana = await orderAt([], { phone: "51987654321", name: "Ana Torres" });
    const luis = await orderAt([], {
      phone: "51911222333",
      name: "Luis 24 Horas",
    });

    expect(await numbersFor("search=torr")).toEqual([ana.number]);
    expect(await numbersFor("search=luis%2024")).toEqual([luis.number]);
    expect(await numbersFor(`search=%23${luis.number}`)).toEqual([luis.number]);
    expect(await numbersFor("search=987%20654")).toEqual([ana.number]);
    expect(await numbersFor("search=nadie")).toEqual([]);
  });
});
