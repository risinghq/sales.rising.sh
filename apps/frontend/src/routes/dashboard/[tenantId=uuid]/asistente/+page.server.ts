import type { AssistantSettings, StockLocation } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [settings, locations] = await Promise.all([
    readApi<AssistantSettings>(fetch, "/api/assistant/settings"),
    readApi<StockLocation[]>(fetch, "/api/stock/locations"),
  ]);

  return { settings, locations };
};
