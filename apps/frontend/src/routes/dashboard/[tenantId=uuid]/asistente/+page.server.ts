import type {
  AssistantVersions,
  Conversation,
  StockLocation,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import { mayRole } from "#lib/utils/role-rights.js";
import type { PageServerLoad } from "./$types";
import type { Simulation } from "./probar/+page.server.js";

export const load: PageServerLoad = async ({ fetch, locals }) => {
  const mayTry = mayRole(locals.user?.role, "tryAssistant");

  const [versions, locations, trial] = await Promise.all([
    readApi<AssistantVersions>(fetch, "/api/assistant/settings"),
    readApi<StockLocation[]>(fetch, "/api/stock/locations"),
    mayTry ? readTrial(fetch) : null,
  ]);

  return { versions, locations, trial };
};

/** The latest simulation, to go on with it beside the settings. */
async function readTrial(fetch: typeof globalThis.fetch) {
  const [simulations, status] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/simulator/conversations"),
    readApi<{ hasOpenAiKey: boolean }>(fetch, "/api/simulator/status"),
  ]);
  const latest = simulations[0];

  return {
    hasKey: status.hasOpenAiKey,
    opened: latest
      ? await readApi<Simulation>(
          fetch,
          `/api/simulator/conversation/${encodeURIComponent(latest.phone_number)}`,
        )
      : null,
  };
}
