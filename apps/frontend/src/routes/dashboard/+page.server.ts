import { redirect } from "@sveltejs/kit";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

type Tenant = { id: string; name: string; ai_configured?: boolean };

/**
 * /dashboard holds no business, so it opens one: the business last opened,
 * else a member's only business, else the list to pick from.
 */
export const load: PageServerLoad = async ({ locals, fetch }) => {
  const { tenants, lastTenantId } = await readApi<{
    tenants: Tenant[];
    lastTenantId: string | null;
  }>(fetch, "/api/tenants");

  const last = tenants.find((t) => t.id === lastTenantId);
  if (last) redirect(303, `/dashboard/${last.id}`);

  const only = tenants.length === 1 ? tenants[0] : undefined;
  if (only && !locals.user?.isPlatformOperator) {
    redirect(303, `/dashboard/${only.id}`);
  }
  return { tenants };
};
