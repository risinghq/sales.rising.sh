import type {
  AssistantUsage,
  Conversation,
  OrderMetrics,
  ProductRequest,
} from "@vendeya/types";
import type { SetupStatus } from "#lib/components/home/setup-checklist.svelte";
import { readApi } from "#lib/server/read-api.js";
import { PENDING_WORK } from "#lib/state/pending-work.js";
import { mayRole } from "#lib/utils/role-rights.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ depends, fetch, locals }) => {
  // The lists stay in step with the counts beside them.
  depends(PENDING_WORK);
  const mayFinishSetup = mayRole(locals.user?.role, "administer");
  const mayStock = mayRole(locals.user?.role, "editCatalog");

  const [waiting, metrics, usage, setup, requests] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/conversations?waiting=1"),
    readApi<OrderMetrics>(fetch, "/api/orders/metrics"),
    readApi<AssistantUsage>(fetch, "/api/assistant/usage"),
    mayFinishSetup
      ? readApi<SetupStatus>(fetch, "/api/admin/setup-status")
      : null,
    mayStock ? readApi<ProductRequest[]>(fetch, "/api/catalog/requests") : null,
  ]);

  return { waiting, metrics, usage, setup, missing: requests?.length ?? 0 };
};
