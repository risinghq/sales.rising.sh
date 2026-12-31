/**
 * The dashboard's Orders page loads its rows on the server. The load has to use
 * the `fetch` SvelteKit hands it, because the global one cannot resolve a
 * relative `/api/...` URL.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { Hono } from "hono";

import {
  createMember,
  createTenantFixture,
  fileOrder,
  insertConversation,
  type TenantFixture,
} from "./helpers/tenancy.ts";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import orderRoutes from "../src/routes/orders.ts";
import { importFrontend } from "./helpers/frontend.ts";

const { load } = await importFrontend<{
  load: (event: {
    url: URL;
    cookies: { get: (name: string) => string | undefined };
    fetch: typeof fetch;
  }) => Promise<{
    orders: Array<{ id: string }>;
    total: number;
    counts: Record<string, number> | null;
  }>;
}>("routes/dashboard/[tenantId=uuid]/orders/+page.server.ts");

const CUSTOMER = "51900777888";

describe("the orders page load", () => {
  let app: Hono;
  let tenant: TenantFixture;
  let token: string;
  let orderId: string;

  /**
   * What SvelteKit passes to `load`: a relative URL is answered in-process,
   * with the business header `handleFetch` adds from the page's URL.
   */
  const kitFetch = ((input: string | URL | Request, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    headers.set("X-Tenant-Id", tenant.tenantId);
    return app.request(String(input), { ...init, headers });
  }) as typeof fetch;

  const cookies = { get: (name: string) => (name === "session" ? token : "") };
  const pageUrl = (query = "") =>
    new URL(`http://dashboard.test/dashboard/orders${query}`);

  beforeEach(async () => {
    app = new Hono();
    app.use("/api/*", requireAuth);
    app.route("/api/orders", orderRoutes);
    app.onError(errorHandler);

    tenant = await createTenantFixture("orders-load");
    await insertConversation(tenant.ref(CUSTOMER), { clientName: "Ana" });
    orderId = (await fileOrder(tenant.ref(CUSTOMER), { name: "Ana" })).id;

    const { userId } = await createMember(tenant, "admin");
    token = generateSessionToken();
    await createSession(token, userId, tenant.tenantId);
  });

  it("returns the tenant's orders and what waits in each queue", async () => {
    const data = await load({ url: pageUrl(), cookies, fetch: kitFetch });

    expect(data.orders.map((o) => o.id)).toEqual([orderId]);
    expect(data.total).toBe(1);
    expect(data.counts).toMatchObject({ confirm: 1, dispatch: 0 });
  });

  it.each([
    ["?queue=confirm", 1],
    ["?queue=dispatch", 0],
    ["?queue=unknown", 1],
    ["?search=ana", 1],
    ["?search=nobody", 0],
    ["?page=2", 0],
  ])("shows what %s asks for", async (query, shown) => {
    const data = await load({ url: pageUrl(query), cookies, fetch: kitFetch });

    expect(data.orders).toHaveLength(shown);
  });

  it("fails when the orders cannot be read", async () => {
    const failing = (async () =>
      new Response(null, { status: 500 })) as typeof fetch;

    await expect(
      load({ url: pageUrl(), cookies, fetch: failing }),
    ).rejects.toMatchObject({ status: 502 });
  });

  it("returns nothing without a session", async () => {
    const data = await load({
      url: pageUrl(),
      cookies: { get: () => undefined },
      fetch: kitFetch,
    });

    expect(data).toMatchObject({ orders: [], total: 0, counts: null });
  });
});
