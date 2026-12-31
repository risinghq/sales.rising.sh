import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

type Business = { id: string; name: string };

export const load: PageServerLoad = ({ fetch }) =>
  readApi<{ tenants: Business[] }>(fetch, "/api/tenants");
