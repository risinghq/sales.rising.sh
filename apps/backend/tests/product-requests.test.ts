/**
 * What customers wanted and could not buy. The assistant notes it, and the
 * catalog lists each item with everyone who asked, so staff can stock it and
 * write back.
 */

import { beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import type { ProductRequest } from "@vendeya/types";

import { runTool, toolsFor } from "../src/domains/assistant/tools/index.ts";
import { ProductService } from "../src/domains/catalog/products.ts";
import { VariantService } from "../src/domains/catalog/variants.ts";
import { StockService } from "../src/domains/stock/index.ts";
import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import catalogRoutes from "../src/routes/catalog.ts";
import {
  createMember,
  createTenantFixture,
  insertConversation,
  type TenantFixture,
} from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/catalog", catalogRoutes);
app.onError(errorHandler);

const TOOLS = toolsFor({ caliddaCredit: false, staffCloses: false });
const ANA = "51900000001";
const LUIS = "51900000002";

describe("what customers could not buy", () => {
  let tenant: TenantFixture;

  async function request(
    method: "GET" | "DELETE",
    query = "",
    {
      role = "admin",
      of = tenant,
    }: { role?: "admin" | "sales_agent"; of?: TenantFixture } = {},
  ): Promise<Response> {
    const { userId } = await createMember(of, role);
    const token = generateSessionToken();
    await createSession(token, userId, of.tenantId);
    return await app.request(`/api/catalog/requests${query}`, {
      method,
      headers: { Cookie: `session=${token}`, "X-Tenant-Id": of.tenantId },
    });
  }

  const listed = async (of = tenant) =>
    (await (await request("GET", "", { of })).json()) as ProductRequest[];

  const note = async (
    phone: string,
    wanted: string,
    {
      variantId = null,
      simulated = false,
    }: { variantId?: string | null; simulated?: boolean } = {},
  ) =>
    (
      await runTool(
        TOOLS,
        {
          tenantId: tenant.tenantId,
          channelAccountId: tenant.channelAccountId,
          phone,
          channel: "whatsapp",
          simulated,
          stockLocationId: null,
        },
        "note_missing_product",
        { wanted, variant_id: variantId },
      )
    ).result;

  beforeEach(async () => {
    tenant = await createTenantFixture("product-requests");
    await insertConversation(tenant.ref(ANA), { clientName: "Ana Torres" });
    await insertConversation(tenant.ref(LUIS));
  });

  it("lists an item once with everyone who asked, the most wanted first", async () => {
    await note(ANA, "Gorra azul");
    await note(ANA, "Pantalón negro");
    await note(LUIS, "pantalon  negro");
    await note(LUIS, "Pantalón negro");

    const items = await listed();

    expect(items.map(({ customers }) => customers.length)).toEqual([2, 1]);
    expect(items[0]).toMatchObject({ product_id: null, available: null });
    expect(items[0]!.customers.map(({ name }) => name).toSorted()).toEqual([
      "Ana Torres",
      null,
    ]);
    expect(items[1]!.name).toBe("Gorra azul");
  });

  it("names a variant that ran out and says when it has units again", async () => {
    const product = await ProductService.create({
      tenantId: tenant.tenantId,
      name: "Polo",
      category: "ropa",
    });
    const variant = await VariantService.create(tenant.tenantId, product.id, {
      name: "Rojo / M",
      sku: "POLO-R-M",
      price_cents: 4990,
      cost_cents: null,
      is_active: 1,
    });
    await note(ANA, "polo rojo M", { variantId: variant.id });
    await note(LUIS, "polo rojo mediano", { variantId: variant.id });

    expect(await listed()).toMatchObject([
      { name: "Polo, Rojo / M", product_id: product.id, available: 0 },
    ]);

    const location = await StockService.defaultLocation(tenant.tenantId);
    await StockService.record({
      tenantId: tenant.tenantId,
      variantId: variant.id,
      locationId: location!.id,
      kind: "receive",
      quantity: 4,
      createdBy: null,
    });
    expect((await listed())[0]!.available).toBe(4);
  });

  it("leaves the list when settled and returns when someone asks again", async () => {
    await note(ANA, "Gorra azul");
    const [item] = await listed();

    const settled = await request(
      "DELETE",
      `?${new URLSearchParams({ key: item!.key })}`,
    );
    expect(settled.status).toBe(200);
    expect(await listed()).toEqual([]);

    await note(LUIS, "Gorra azul");
    expect((await listed())[0]!.customers).toHaveLength(1);
  });

  it("notes nothing from a simulation or for another business's variant", async () => {
    const other = await createTenantFixture("product-requests-other");
    const product = await ProductService.create({
      tenantId: other.tenantId,
      name: "Polo",
      category: "ropa",
    });
    const theirs = await VariantService.create(other.tenantId, product.id, {
      name: null,
      sku: "POLO",
      price_cents: 4990,
      cost_cents: null,
      is_active: 1,
    });

    expect(await note(ANA, "Gorra", { simulated: true })).toEqual({
      noted: true,
    });
    expect(await note(ANA, "Polo", { variantId: theirs.id })).toEqual({
      error: "variant not found",
    });
    expect(await listed()).toEqual([]);
  });

  it("stays inside the business and with those who edit the catalog", async () => {
    await note(ANA, "Gorra azul");
    const other = await createTenantFixture("product-requests-other");

    expect(await listed(other)).toEqual([]);
    expect((await request("GET", "", { role: "sales_agent" })).status).toBe(
      403,
    );
  });
});
