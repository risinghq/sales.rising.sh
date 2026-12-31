import { redirect } from "@sveltejs/kit";
import type { ProductRequest } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import { mayRole } from "#lib/utils/role-rights.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch, locals, params }) => {
  if (!mayRole(locals.user?.role, "editCatalog")) {
    redirect(303, `/dashboard/${params.tenantId}/catalog`);
  }
  return {
    requests: await readApi<ProductRequest[]>(fetch, "/api/catalog/requests"),
  };
};
