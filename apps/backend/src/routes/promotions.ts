import { describeRule, type Promotion } from "@vendeya/types";
import { Hono, type Context } from "hono";
import {
  parsePromotion,
  type PromotionFields,
  PromotionService,
} from "../domains/promotions/index.ts";
import { jsonObject, pathParam } from "../lib/http.ts";
import {
  activeTenantId,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.ts";
import { logAction } from "../platform/audit/logger.ts";

const requireCatalogWrite = requireRole("admin", "developer", "supervisor");

/** The history names a promotion by its rule, which it keeps once deleted. */
async function log(
  c: Context,
  action: "create_promotion" | "update_promotion" | "delete_promotion",
  promotion: Promotion,
): Promise<void> {
  await logAction(
    { userId: c.get("user").id, tenantId: activeTenantId(c) },
    action,
    "promotion",
    promotion.id,
    { name: describeRule(promotion), is_active: promotion.is_active },
  );
}

/** Why the products someone chose cannot have a promotion, or null. */
async function refusedReach(
  tenantId: string,
  { covers_all, product_ids }: PromotionFields,
): Promise<string | null> {
  if (covers_all) return null;
  if (product_ids.length === 0) return "choose at least one product";

  return (await PromotionService.sells(tenantId, product_ids))
    ? null
    : "product_ids names a product the business does not have";
}

export const promotions = new Hono();
promotions.use("/*", requireTenantScope);

promotions.get("/", async (c) =>
  c.json(await PromotionService.list(activeTenantId(c))),
);

promotions.post("/", requireCatalogWrite, async (c) => {
  const body = await jsonObject(c);
  if (!body)
    return c.json({ error: "Request body must be a JSON object" }, 400);
  const fields = parsePromotion(body);
  if (typeof fields === "string") return c.json({ error: fields }, 400);
  const refused = await refusedReach(activeTenantId(c), fields);
  if (refused) return c.json({ error: refused }, 400);

  const promotion = await PromotionService.create(activeTenantId(c), fields);
  await log(c, "create_promotion", promotion);
  return c.json(promotion, 201);
});

promotions.patch("/:id", requireCatalogWrite, async (c) => {
  const tenantId = activeTenantId(c);
  const id = pathParam(c, "id");
  const body = await jsonObject(c);
  if (!body)
    return c.json({ error: "Request body must be a JSON object" }, 400);
  const current = await PromotionService.get(tenantId, id);
  if (!current) return c.json({ error: "promotion not found" }, 404);

  // The result has to make sense as a whole, so the change is parsed with
  // what it leaves as it was.
  const fields = parsePromotion({ ...current, ...body });
  if (typeof fields === "string") return c.json({ error: fields }, 400);
  // One whose products were all deleted can still be paused.
  if ("covers_all" in body || "product_ids" in body) {
    const refused = await refusedReach(tenantId, fields);
    if (refused) return c.json({ error: refused }, 400);
  }

  const promotion = await PromotionService.replace(tenantId, id, fields);
  if (!promotion) return c.json({ error: "promotion not found" }, 404);
  await log(c, "update_promotion", promotion);
  return c.json(promotion);
});

promotions.delete("/:id", requireCatalogWrite, async (c) => {
  const tenantId = activeTenantId(c);
  const id = pathParam(c, "id");
  const promotion = await PromotionService.get(tenantId, id);
  if (!promotion || !(await PromotionService.delete(tenantId, id))) {
    return c.json({ error: "promotion not found" }, 404);
  }
  await log(c, "delete_promotion", promotion);
  return c.body(null, 204);
});
