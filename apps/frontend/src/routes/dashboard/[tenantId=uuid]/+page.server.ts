import type { Conversation, OrderMetrics } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [conversations, metrics] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/conversations"),
    readApi<OrderMetrics>(fetch, "/api/orders/metrics"),
  ]);

  const waiting = conversations
    .filter(({ status }) => status === "human_takeover")
    .sort((a, b) => b.last_activity_at - a.last_activity_at);

  return { waiting, metrics };
};
