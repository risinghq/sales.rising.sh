import type { BusinessSettings } from "#lib/components/admin/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => ({
  settings: await readApi<BusinessSettings>(fetch, "/api/admin/settings"),
});
