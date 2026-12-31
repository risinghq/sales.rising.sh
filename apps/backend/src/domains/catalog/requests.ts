import type { ConversationRef, ProductRequest } from "@vendeya/types";
import { db } from "../../db/index.ts";
import { searchWords } from "./search.ts";

/** Most rows one reading takes, newest first. */
const READ_LIMIT = 1000;

/** "Zapatillas  Blancas" and "zapatilla blanca" are one item. */
function itemKey(wanted: string): string {
  return searchWords(wanted).join(" ");
}

type RequestRow = {
  item_key: string;
  wanted: string;
  asked_at: number;
  phone_number: string;
  channel_account_id: string;
  product_id: string | null;
  product_name: string | null;
  variant_name: string | null;
  customer_name: string | null;
  available: number | null;
};

/** The item a row is about, with nobody asking for it yet. */
function itemOf(row: RequestRow): ProductRequest {
  // A variant's own name, since each customer words it their way.
  const name = [row.product_name, row.variant_name].filter(Boolean).join(", ");

  return {
    key: row.item_key,
    name: name || row.wanted,
    product_id: row.product_id,
    available: row.product_id ? Math.max(0, row.available ?? 0) : null,
    customers: [],
  };
}

/** One item per key, holding each customer who asked, in the order of the rows. */
function groupByItem(rows: RequestRow[]): ProductRequest[] {
  const items = new Map<string, ProductRequest>();

  for (const row of rows) {
    const item = items.get(row.item_key) ?? itemOf(row);
    item.customers.push({
      phone_number: row.phone_number,
      channel_account_id: row.channel_account_id,
      name: row.customer_name,
      asked_at: row.asked_at,
    });
    items.set(row.item_key, item);
  }

  return [...items.values()];
}

export const ProductRequests = {
  /**
   * Notes that a customer wanted something they could not buy. Asking again
   * moves the request to now, so a customer counts once per item.
   */
  note: async (
    ref: ConversationRef,
    item: { wanted: string; variantId: string | null },
  ): Promise<void> => {
    const { wanted, variantId } = item;
    const askedAt = Date.now();

    await db
      .insertInto("product_requests")
      .values({
        tenant_id: ref.tenantId,
        channel_account_id: ref.channelAccountId,
        phone_number: ref.phoneNumber,
        item_key: variantId ?? itemKey(wanted),
        wanted,
        variant_id: variantId,
        asked_at: askedAt,
      })
      .onConflict((oc) =>
        oc
          .columns([
            "tenant_id",
            "item_key",
            "channel_account_id",
            "phone_number",
          ])
          .doUpdateSet({ wanted, asked_at: askedAt }),
      )
      .execute();
  },

  /** Each item with who asked for it: the most wanted first, then the newest. */
  list: async (tenantId: string): Promise<ProductRequest[]> => {
    const rows = await db
      .selectFrom("product_requests as r")
      .leftJoin("product_variants as v", (join) =>
        join
          .onRef("v.id", "=", "r.variant_id")
          .onRef("v.tenant_id", "=", "r.tenant_id"),
      )
      .leftJoin("products as p", (join) =>
        join
          .onRef("p.id", "=", "v.product_id")
          .onRef("p.tenant_id", "=", "v.tenant_id"),
      )
      .select((eb) => [
        "r.item_key",
        "r.wanted",
        "r.asked_at",
        "r.phone_number",
        "r.channel_account_id",
        "p.id as product_id",
        "p.name as product_name",
        "v.name as variant_name",
        eb
          .selectFrom("customers as c")
          .select("c.name")
          .whereRef("c.tenant_id", "=", "r.tenant_id")
          .whereRef("c.phone", "=", "r.phone_number")
          .limit(1)
          .as("customer_name"),
        eb
          .selectFrom("stock_levels as l")
          .select((level) =>
            level.fn
              .coalesce(
                level.fn.sum<number>(
                  level("l.on_hand", "-", level.ref("l.reserved")),
                ),
                level.lit(0),
              )
              .as("available"),
          )
          .whereRef("l.variant_id", "=", "v.id")
          .whereRef("l.tenant_id", "=", "v.tenant_id")
          .as("available"),
      ])
      .where("r.tenant_id", "=", tenantId)
      .orderBy("r.asked_at", "desc")
      .limit(READ_LIMIT)
      .execute();

    // The sort keeps the newest first among items asked for equally.
    return groupByItem(rows).toSorted(
      (a, b) => b.customers.length - a.customers.length,
    );
  },

  /** Takes an item off the list. A customer who asks again puts it back. */
  settle: async (tenantId: string, key: string): Promise<void> => {
    await db
      .deleteFrom("product_requests")
      .where("tenant_id", "=", tenantId)
      .where("item_key", "=", key)
      .execute();
  },
};
