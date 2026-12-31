import type { Conversation, OrderMetrics } from "@vendeya/types";
import type { SetupStatus } from "#lib/components/home/setup-checklist.svelte";
import { readApi } from "#lib/server/read-api.js";
import { PENDING_WORK } from "#lib/state/pending-work.js";
import { mayRole } from "#lib/utils/role-rights.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ depends, fetch, locals }) => {
  // The lists stay in step with the counts beside them.
  depends(PENDING_WORK);
  const mayFinishSetup = mayRole(locals.user?.role, "administer");

  const [waiting, metrics, setup] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/conversations?waiting=1"),
    readApi<OrderMetrics>(fetch, "/api/orders/metrics"),
    mayFinishSetup
      ? readApi<SetupStatus>(fetch, "/api/admin/setup-status")
      : null,
  ]);

  return { waiting, metrics, setup };
};
