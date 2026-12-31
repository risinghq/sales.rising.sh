import type { AssistantVersions, StockLocation } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [versions, locations] = await Promise.all([
    readApi<AssistantVersions>(fetch, "/api/assistant/settings"),
    readApi<StockLocation[]>(fetch, "/api/stock/locations"),
  ]);

  return { versions, locations };
};
