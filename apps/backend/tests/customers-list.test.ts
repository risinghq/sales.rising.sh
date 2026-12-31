/**
 * The customers list reaches every customer of the business: a page says how
 * many match in all, and a search finds one by name or by a phone as people
 * write it.
 */

import type { CustomerPage } from "@vendeya/types";
import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import { CustomerService } from "../src/domains/customers/index.ts";
import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import customerRoutes from "../src/routes/customers.ts";
import { createMember, createTenantFixture } from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/customers", customerRoutes);
app.onError(errorHandler);

describe("the customers list", () => {
  let headers: Record<string, string>;

  async function find(query: Record<string, string>) {
    const params = new URLSearchParams(query);
    const response = await app.request(`/api/customers?${params}`, { headers });
    expect(response.ok, await response.clone().text()).toBe(true);

    const { customers, total } = (await response.json()) as CustomerPage;
    return { names: customers.map(({ name }) => name), total };
  }

  beforeEach(async () => {
    const tenant = await createTenantFixture("customers-list");
    const other = await createTenantFixture("customers-list-other");
    const people = [
      { tenantId: tenant.tenantId, name: "Ana Torres", phone: "51987654321" },
      { tenantId: tenant.tenantId, name: "Luis Rojas", phone: "51912345678" },
      { tenantId: tenant.tenantId, name: "Rosa Torres", phone: "51955544433" },
      { tenantId: other.tenantId, name: "Eva Torres", phone: "51987654321" },
    ];
    for (const { tenantId, ...person } of people) {
      await CustomerService.upsertByPhone(tenantId, person);
    }

    const { userId } = await createMember(tenant, "admin");
    const token = generateSessionToken();
    await createSession(token, userId, tenant.tenantId);
    headers = { Cookie: `session=${token}`, "X-Tenant-Id": tenant.tenantId };
  });

  it("counts every match on each of its pages", async () => {
    const first = await find({ limit: "2", offset: "0" });
    const second = await find({ limit: "2", offset: "2" });

    expect(first.total).toBe(3);
    expect(second.total).toBe(3);
    expect([...first.names, ...second.names].toSorted()).toEqual([
      "Ana Torres",
      "Luis Rojas",
      "Rosa Torres",
    ]);
  });

  it.each([
    ["987 654 321", ["Ana Torres"]],
    ["+51 987-654-321", ["Ana Torres"]],
    ["5678", ["Luis Rojas"]],
    ["torres", ["Ana Torres", "Rosa Torres"]],
    ["nadie", []],
  ])("finds who %j names", async (search, names) => {
    const found = await find({ search });

    expect(found.names.toSorted()).toEqual(names);
    expect(found.total).toBe(names.length);
  });
});
