/**
 * A business sets what it takes off its prices. An order and the assistant's
 * quote apply the promotions running that day, and an order keeps what it was
 * sold for after the promotion changes.
 */

import { beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import type {
  OrderDetail,
  Product,
  ProductVariant,
  Promotion,
} from "@vendeya/types";

import {
  runTool,
  toolsFor,
  type ToolContext,
} from "../src/domains/assistant/tools/index.ts";
import { ProductService } from "../src/domains/catalog/products.ts";
import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import catalogRoutes from "../src/routes/catalog.ts";
import orderRoutes from "../src/routes/orders.ts";
import { promotions } from "../src/routes/promotions.ts";
import stockRoutes from "../src/routes/stock.ts";
import { createMember, createTenantFixture } from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/catalog", catalogRoutes);
app.route("/api/orders", orderRoutes);
app.route("/api/promotions", promotions);
app.route("/api/stock", stockRoutes);
app.onError(errorHandler);

type Caller = (
  method: string,
  path: string,
  body?: unknown,
) => Promise<Response>;

async function callerAs(
  tenantId: string,
  role: "admin" | "sales_agent",
): Promise<Caller> {
  const { userId } = await createMember({ tenantId }, role);
  const token = generateSessionToken();
  await createSession(token, userId, tenantId);
  return async (method, path, body) =>
    await app.request(path, {
      method,
      headers: {
        Cookie: `session=${token}`,
        "X-Tenant-Id": tenantId,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
}

async function json<T>(response: Response, status: number): Promise<T> {
  expect(response.status, await response.clone().text()).toBe(status);
  return (await response.json()) as T;
}

const TOOLS = toolsFor({ caliddaCredit: false, staffCloses: false });
const TWO_FOR_80 = { kind: "bundle", units: 2, price_cents: 80_00 };

describe("promotions", () => {
  let tenantId: string;
  let channelAccountId: string;
  let admin: Caller;
  let polo: ProductVariant;

  beforeEach(async () => {
    ({ tenantId, channelAccountId } = await createTenantFixture("promotions"));
    admin = await callerAs(tenantId, "admin");

    const product = await json<Product>(
      await admin("POST", "/api/catalog/products", {
        name: "Polo",
        category: "ropa",
      }),
      200,
    );
    await ProductService.update(tenantId, product.id, { status: "active" });
    polo = await json<ProductVariant>(
      await admin("POST", `/api/catalog/products/${product.id}/variants`, {
        sku: "POLO-M",
        price_cents: 50_00,
      }),
      201,
    );
    await json(
      await admin("POST", "/api/stock/movements", {
        variant_id: polo.id,
        kind: "receive",
        quantity: 20,
      }),
      201,
    );
  });

  const promote = async (body: object) =>
    await json<Promotion>(await admin("POST", "/api/promotions", body), 201);

  const order = async (line: object) =>
    await json<OrderDetail>(
      await admin("POST", "/api/orders", {
        customer: { name: "Ana Torres", phone: "51987654321" },
        lines: [{ variant_id: polo.id, ...line }],
      }),
      201,
    );

  async function tool(name: string, args: object): Promise<any> {
    const ctx: ToolContext = {
      tenantId,
      channelAccountId,
      channel: "whatsapp",
      phone: "51987654321",
      stockLocationId: null,
      simulated: true,
    };
    return (await runTool(TOOLS, ctx, name, args)).result;
  }

  it("come off an order, which keeps them when they end", async () => {
    const promotion = await promote({
      ...TWO_FOR_80,
      product_ids: [polo.product_id],
    });
    const placed = await order({ quantity: 3 });
    expect(placed.lines[0]).toMatchObject({
      unit_price_cents: 50_00,
      discount_cents: 20_00,
      promotion: "2 por S/ 80",
    });
    expect(placed.total_cents).toBe(130_00);

    const gone = await admin("DELETE", `/api/promotions/${promotion.id}`);
    expect(gone.status).toBe(204);
    const later = await json<OrderDetail>(
      await admin("GET", `/api/orders/${placed.id}`),
      200,
    );
    expect(later.total_cents).toBe(130_00);
    expect((await order({ quantity: 2 })).total_cents).toBe(100_00);
  });

  it("leave a price set by hand alone", async () => {
    await promote({ ...TWO_FOR_80, covers_all: true });
    const placed = await order({ quantity: 2, unit_price_cents: 45_00 });
    expect(placed.total_cents).toBe(90_00);
  });

  it("wait for their day and stop while paused", async () => {
    await promote({ ...TWO_FOR_80, covers_all: true, starts_on: "2999-01-01" });
    expect((await order({ quantity: 2 })).total_cents).toBe(100_00);

    const { id } = await promote({ ...TWO_FOR_80, covers_all: true });
    const paused = await json<Promotion>(
      await admin("PATCH", `/api/promotions/${id}`, { is_active: false }),
      200,
    );
    expect(paused).toMatchObject({ ...TWO_FOR_80, is_active: false });
    expect((await order({ quantity: 2 })).total_cents).toBe(100_00);
  });

  it("reach the assistant's search, quote and list", async () => {
    await promote({ ...TWO_FOR_80, product_ids: [polo.product_id] });

    const { products } = await tool("search_products", { query: "polo" });
    expect(products[0].promotions).toEqual(["2 por S/ 80"]);

    const quote = await tool("quote", {
      lines: [{ variant_id: polo.id, quantity: 2 }],
      zone_id: null,
    });
    expect(quote.lines[0]).toMatchObject({
      promotion: "2 por S/ 80",
      discount: "S/ 20.00",
      line_total: "S/ 80.00",
    });
    expect(quote.total).toBe("S/ 80.00");

    const list = await tool("list_promotions", {});
    expect(list.promotions).toMatchObject([
      { promotion: "2 por S/ 80", products: ["Polo"] },
    ]);
  });

  it("cover nothing once their products are deleted, not everything", async () => {
    await promote({ ...TWO_FOR_80, product_ids: [polo.product_id] });
    const [saved] = await json<Promotion[]>(
      await admin("GET", "/api/promotions"),
      200,
    );
    expect(saved).toMatchObject({
      covers_all: false,
      product_ids: [polo.product_id],
    });
    expect(
      (
        await admin("PATCH", `/api/promotions/${saved!.id}`, {
          product_ids: [],
        })
      ).status,
    ).toBe(400);
  });

  it.each([
    [{ kind: "gift", units: 1, covers_all: true }, "kind must be"],
    [{ kind: "percent", units: 1, percent: 100, covers_all: true }, "percent"],
    [
      { kind: "take_pay", units: 3, pay_units: 3, covers_all: true },
      "pay_units",
    ],
    [{ ...TWO_FOR_80, covers_all: true, ends_on: "2027-02-30" }, "ends_on"],
    [TWO_FOR_80, "product_ids"],
  ])("refuse %j", async (body, reason) => {
    const { error } = await json<{ error: string }>(
      await admin("POST", "/api/promotions", body),
      400,
    );
    expect(error).toContain(reason);
  });

  it("belong to one business, and a sales agent only reads them", async () => {
    const other = await createTenantFixture("another-shop");
    const stranger = await callerAs(other.tenantId, "admin");
    const refused = await stranger("POST", "/api/promotions", {
      ...TWO_FOR_80,
      product_ids: [polo.product_id],
    });
    expect(refused.status).toBe(400);

    const { id } = await promote({ ...TWO_FOR_80, covers_all: true });
    expect((await stranger("GET", "/api/promotions")).status).toBe(200);
    expect((await stranger("DELETE", `/api/promotions/${id}`)).status).toBe(
      404,
    );

    const agent = await callerAs(tenantId, "sales_agent");
    expect((await agent("GET", "/api/promotions")).status).toBe(200);
    expect((await agent("DELETE", `/api/promotions/${id}`)).status).toBe(403);
  });
});
