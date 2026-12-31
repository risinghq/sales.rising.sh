import type { Conversation, OrderMetrics } from "@vendeya/types";
import type { SetupStatus } from "#lib/components/home/setup-checklist.svelte";
import { readApi } from "#lib/server/read-api.js";
import { mayRole } from "#lib/utils/role-rights.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch, locals }) => {
  const mayFinishSetup = mayRole(locals.user?.role, "administer");

  const [conversations, metrics, setup] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/conversations"),
    readApi<OrderMetrics>(fetch, "/api/orders/metrics"),
    mayFinishSetup
      ? readApi<SetupStatus>(fetch, "/api/admin/setup-status")
      : null,
  ]);

  const waiting = conversations
    .filter(({ status }) => status === "human_takeover")
    .sort((a, b) => b.last_activity_at - a.last_activity_at);

  return { waiting, metrics, setup };
};
