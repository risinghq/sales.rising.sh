import {
  type Customer,
  type CustomerAddress,
  type DeliveryZone,
  type Promotion,
  promotionState,
  type StockLocation,
  type StockRow,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import { limaDateString } from "#lib/utils/formatters.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch, url }) => {
  const customerId = url.searchParams.get("customer");
  const customerPath = `/api/customers/${encodeURIComponent(customerId ?? "")}`;

  const [locations, zones, promotions, customer, addresses] = await Promise.all(
    [
      readApi<StockLocation[]>(fetch, "/api/stock/locations"),
      readApi<DeliveryZone[]>(fetch, "/api/delivery-zones"),
      readApi<Promotion[]>(fetch, "/api/promotions"),
      customerId ? readApi<Customer>(fetch, customerPath) : null,
      customerId
        ? readApi<CustomerAddress[]>(fetch, `${customerPath}/addresses`)
        : [],
    ],
  );

  // With several locations the order names one, so the page starts on the
  // first and reads its stock.
  const first = locations.length > 1 ? locations[0] : undefined;
  const stock = await readApi<StockRow[]>(
    fetch,
    first
      ? `/api/stock?location_id=${encodeURIComponent(first.id)}`
      : "/api/stock",
  );

  const today = limaDateString();
  return {
    locations,
    stock,
    zones: zones.filter((zone) => zone.is_active),
    promotions: promotions.filter(
      (promotion) => promotionState(promotion, today) === "active",
    ),
    customer,
    addresses,
  };
};
