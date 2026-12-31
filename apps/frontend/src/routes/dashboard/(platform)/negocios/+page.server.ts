import type { Business } from "#lib/components/platform/business-list.svelte";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ fetch }) =>
  readApi<{ tenants: Business[] }>(fetch, "/api/tenants");
