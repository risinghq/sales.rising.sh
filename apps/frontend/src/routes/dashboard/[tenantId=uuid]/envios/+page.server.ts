import type { OrderStatus, ShipmentSummary } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

const OPEN: OrderStatus[] = ["pending", "confirmed", "packed", "shipped"];

/** Delivered shipments are history; the page shows only the latest. */
const RECENT_DELIVERED = 20;

export const load: PageServerLoad = async ({ fetch }) => {
  const shipments = (statuses: OrderStatus[], limit: number) => {
    const query = new URLSearchParams({
      status: statuses.join(","),
      limit: String(limit),
    });

    return readApi<ShipmentSummary[]>(fetch, `/api/orders/shipments?${query}`);
  };

  const [open, delivered] = await Promise.all([
    shipments(OPEN, 200),
    shipments(["delivered"], RECENT_DELIVERED),
  ]);

  return { open, delivered };
};
