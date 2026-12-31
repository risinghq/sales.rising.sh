import { isPlan } from "@vendeya/types";
import { newId } from "@vendeya/utils";
import { Hono } from "hono";
import { jsonObject, pathParam, type JsonBody } from "../lib/http.ts";
import {
  MembershipService,
  TenantService,
  isTenantRole,
} from "../domains/tenants/index.ts";
import { auditStatement, logAction } from "../platform/audit/logger.ts";
import { requirePlatformOperator } from "../middleware/auth.ts";
import { normalizeEmail } from "../domains/accounts/index.ts";
import { batch, withoutTenantScope } from "../db/index.ts";

const tenants = new Hono();

/** An account is global: a user row is keyed by its id or email. */
const accounts = () =>
  withoutTenantScope("a user account is keyed by its id or email");

/** Tenants the caller can see, with the caller's role in each. */
tenants.get("/", async (c) => {
  const scope = c.get("scope");
  const lastTenantId = c.get("session").activeTenantId;

  if (scope.isPlatformOperator) {
    const all = await TenantService.getAll();
    return c.json({
      tenants: all.map((t) => ({ ...t, role: null })),
      isPlatformOperator: true,
      lastTenantId,
    });
  }

  return c.json({
    tenants: await MembershipService.listForUser(scope.userId),
    isPlatformOperator: false,
    lastTenantId,
  });
});

tenants.post("/", requirePlatformOperator, async (c) => {
  const scope = c.get("scope");
  const checked = TenantService.checkName((await c.req.json<JsonBody>()).name);
  if ("problem" in checked) return c.json({ error: checked.problem }, 400);

  const id = newId();
  await batch([
    TenantService.createStatement({ id, name: checked.name }),
    auditStatement(
      { userId: scope.userId, tenantId: id },
      "create_tenant",
      "tenant",
      id,
      { name: checked.name },
    ),
  ]);

  return c.json(await TenantService.getById(id), 201);
});

/** The plan a business pays for, which the operator sets. */
tenants.patch("/:id", requirePlatformOperator, async (c) => {
  const tenantId = pathParam(c, "id");
  const plan = (await jsonObject(c))?.plan;
  if (!isPlan(plan)) return c.json({ error: "plan is not a known plan" }, 400);

  const before = await TenantService.getById(tenantId);
  if (!before) return c.json({ error: "Tenant not found" }, 404);

  const tenant = await TenantService.update(tenantId, { plan });
  await logAction(
    { userId: c.get("scope").userId, tenantId },
    "change_plan",
    "tenant",
    tenantId,
    { from: before.plan, to: plan },
  );
  return c.json(tenant);
});

tenants.post("/:id/members", requirePlatformOperator, async (c) => {
  const scope = c.get("scope");
  const tenantId = pathParam(c, "id");
  const { userId, email, role } = await c.req.json<JsonBody>();
  const address = normalizeEmail(email);

  if ((!userId && !address) || !isTenantRole(role)) {
    return c.json(
      { error: "userId or email, and a valid role, are required" },
      400,
    );
  }

  if (!(await TenantService.getById(tenantId))) {
    return c.json({ error: "Tenant not found" }, 404);
  }

  // The dashboard names a person by the email they log in with; account
  // tooling names the id. Either resolves to the same global user.
  const user = userId
    ? await accounts()
        .selectFrom("users")
        .select("id")
        .where("id", "=", userId)
        .executeTakeFirst()
    : address
      ? await accounts()
          .selectFrom("users")
          .select("id")
          .where("email", "=", address)
          .executeTakeFirst()
      : undefined;

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const memberId = user.id;

  const membership = await MembershipService.upsert({
    tenantId,
    userId: memberId,
    role,
    createdBy: scope.userId,
  });

  await logAction(
    { userId: scope.userId, tenantId },
    "grant_membership",
    "user",
    memberId,
    { role },
  );

  return c.json(membership, 201);
});

export default tenants;
