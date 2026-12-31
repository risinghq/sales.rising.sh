import type { Conversation, ConversationMessage, Order } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

type Thread = { conversation: Conversation; messages: ConversationMessage[] };

export const load: PageServerLoad = async ({ params, url, fetch }) => {
  // A conversation is (tenant, channel account, phone number). The inbox links
  // carry the channel account. Without it the API refuses to guess between two
  // threads from the same contact on different business numbers.
  const channel = url.searchParams.get("channel");
  const channelQuery = channel ? `?channel=${encodeURIComponent(channel)}` : "";

  const [{ conversation, messages }, { order }] = await Promise.all([
    readApi<Thread>(fetch, `/api/conversations/${params.phone}${channelQuery}`),
    readApi<{ order: Order | null }>(
      fetch,
      `/api/orders/by-conversation/${params.phone}${channelQuery}`,
    ).catch(() => ({ order: null })),
  ]);

  return { conversation, messages, order };
};
