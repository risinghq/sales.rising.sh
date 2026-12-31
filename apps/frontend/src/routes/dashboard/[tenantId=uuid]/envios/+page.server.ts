import type { OrderStatus, ShipmentSummary } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

const OPEN: OrderStatus[] = ["pending", "confirmed", "packed", "shipped"];

/** More than a team works through at once; the oldest come first. */
const MOST_OPEN = 200;

/** Delivered shipments are history; the page shows only the latest. */
const RECENT_DELIVERED = 20;

export const load: PageServerLoad = async ({ fetch }) => {
  const shipments = (query: Record<string, string>) =>
    readApi<ShipmentSummary[]>(
      fetch,
      `/api/orders/shipments?${new URLSearchParams(query)}`,
    );

  const [open, delivered] = await Promise.all([
    shipments({
      status: OPEN.join(","),
      sort: "oldest",
      limit: String(MOST_OPEN),
    }),
    shipments({ status: "delivered", limit: String(RECENT_DELIVERED) }),
  ]);

  return { open, delivered, isCut: open.length === MOST_OPEN };
};
