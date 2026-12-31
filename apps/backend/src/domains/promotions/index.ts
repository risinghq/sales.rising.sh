import {
  promotionState,
  type Promotion,
  type PromotionRule,
} from "@vendeya/types";
import { newId } from "@vendeya/utils";
import { sql, type Compilable, type Selectable } from "kysely";
import { batch, db } from "../../db/index.ts";
import { limaDateString } from "../../db/query.ts";
import type { PromotionsTable } from "../../db/schema.ts";
import type { PromotionFields } from "./parse.ts";

export { parsePromotion, type PromotionFields } from "./parse.ts";

type Row = Selectable<PromotionsTable>;

/** The table's CHECK makes sure each kind has its column. */
function rule(row: Row): PromotionRule {
  switch (row.kind) {
    case "percent":
      return { kind: "percent", units: row.units, percent: row.percent! };
    case "bundle":
      return {
        kind: "bundle",
        units: row.units,
        price_cents: row.price_cents!,
      };
    default:
      return { kind: "take_pay", units: row.units, pay_units: row.pay_units! };
  }
}

const flag = (value: boolean): 0 | 1 => (value ? 1 : 0);

/** The promotion's columns. A rule sets one of the last three. */
function columns(fields: PromotionFields) {
  return {
    kind: fields.kind,
    units: fields.units,
    percent: fields.kind === "percent" ? fields.percent : null,
    price_cents: fields.kind === "bundle" ? fields.price_cents : null,
    pay_units: fields.kind === "take_pay" ? fields.pay_units : null,
    covers_all: flag(fields.covers_all),
    starts_on: fields.starts_on,
    ends_on: fields.ends_on,
    is_active: flag(fields.is_active),
  };
}

/** One bound value however many ids, since D1 binds at most 100. */
function isOneOf(ids: string[]) {
  return sql<boolean>`id IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`;
}

/** Links the products that belong to the business. Others are left out. */
function linkProducts(
  tenantId: string,
  promotionId: string,
  productIds: string[],
): Compilable {
  return db
    .insertInto("promotion_products")
    .columns(["tenant_id", "promotion_id", "product_id"])
    .expression(
      db
        .selectFrom("products")
        .select((eb) => [
          "tenant_id",
          eb.val(promotionId).as("promotion_id"),
          "id as product_id",
        ])
        .where("tenant_id", "=", tenantId)
        .where(isOneOf(productIds)),
    );
}

/** What a business takes off its prices, newest first. */
async function read(tenantId: string, id?: string): Promise<Promotion[]> {
  const [rows, links] = await Promise.all([
    db
      .selectFrom("promotions")
      .selectAll()
      .where("tenant_id", "=", tenantId)
      .$if(id !== undefined, (q) => q.where("id", "=", id!))
      .orderBy("created_at", "desc")
      .orderBy("id", "desc")
      .execute(),
    db
      .selectFrom("promotion_products")
      .select(["promotion_id", "product_id"])
      .where("tenant_id", "=", tenantId)
      .$if(id !== undefined, (q) => q.where("promotion_id", "=", id!))
      .execute(),
  ]);

  return rows.map((row) => ({
    ...rule(row),
    id: row.id,
    covers_all: row.covers_all === 1,
    product_ids: links
      .filter((link) => link.promotion_id === row.id)
      .map((link) => link.product_id),
    starts_on: row.starts_on,
    ends_on: row.ends_on,
    is_active: row.is_active === 1,
    created_at: row.created_at,
  }));
}

export const PromotionService = {
  list: (tenantId: string): Promise<Promotion[]> => read(tenantId),

  /** Whether every id is one of the business's products. */
  sells: async (tenantId: string, productIds: string[]): Promise<boolean> => {
    const { found } = await db
      .selectFrom("products")
      .select((eb) => eb.fn.countAll<number>().as("found"))
      .where("tenant_id", "=", tenantId)
      .where(isOneOf(productIds))
      .executeTakeFirstOrThrow();
    return found === productIds.length;
  },

  /** The promotions that apply to an order placed at `now`. */
  active: async (tenantId: string, now: number): Promise<Promotion[]> => {
    const today = limaDateString(now);
    const promotions = await read(tenantId);
    return promotions.filter((p) => promotionState(p, today) === "active");
  },

  get: async (tenantId: string, id: string): Promise<Promotion | null> =>
    (await read(tenantId, id))[0] ?? null,

  create: async (
    tenantId: string,
    fields: PromotionFields,
  ): Promise<Promotion> => {
    const id = newId();
    await batch([
      db
        .insertInto("promotions")
        .values({ id, tenant_id: tenantId, ...columns(fields) }),
      linkProducts(tenantId, id, fields.product_ids),
    ]);
    return (await PromotionService.get(tenantId, id))!;
  },

  /** Writes a promotion that exists over with `fields`. */
  replace: async (
    tenantId: string,
    id: string,
    fields: PromotionFields,
  ): Promise<Promotion | null> => {
    await batch([
      db
        .updateTable("promotions")
        .set(columns(fields))
        .where("tenant_id", "=", tenantId)
        .where("id", "=", id),
      db
        .deleteFrom("promotion_products")
        .where("tenant_id", "=", tenantId)
        .where("promotion_id", "=", id),
      linkProducts(tenantId, id, fields.product_ids),
    ]);
    return await PromotionService.get(tenantId, id);
  },

  /** An order keeps the discount after its promotion is deleted. */
  delete: async (tenantId: string, id: string): Promise<boolean> => {
    const result = await db
      .deleteFrom("promotions")
      .where("tenant_id", "=", tenantId)
      .where("id", "=", id)
      .executeTakeFirst();
    return result.numDeletedRows > 0n;
  },
};
