import type { StockLocation, StockMovement, StockRow } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

const RECENT_MOVEMENTS = 20;

export const load: PageServerLoad = async ({ url, fetch }) => {
  const locationId = url.searchParams.get("location");
  const filter = locationId
    ? `?${new URLSearchParams({ location_id: locationId })}`
    : "";

  const [rows, locations, movements] = await Promise.all([
    readApi<StockRow[]>(fetch, `/api/stock${filter}`),
    readApi<StockLocation[]>(fetch, "/api/stock/locations"),
    readApi<StockMovement[]>(
      fetch,
      `/api/stock/movements?limit=${RECENT_MOVEMENTS}`,
    ),
  ]);

  return { rows, locations, movements, locationId };
};
