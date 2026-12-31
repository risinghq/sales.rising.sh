import type { HistoryEntry } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ fetch }) =>
  readApi<{ entries: HistoryEntry[] }>(fetch, "/api/platform/history");
