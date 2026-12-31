import type {
  AssistantUsage,
  AssistantVersions,
  Conversation,
  ConversationMessage,
} from "@vendeya/types";
import { redirect } from "@sveltejs/kit";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export type Simulation = {
  conversation: Conversation;
  messages: ConversationMessage[];
};

export const load: PageServerLoad = async ({ locals, params, url, fetch }) => {
  if (locals.user?.role !== "admin" && locals.user?.role !== "developer") {
    redirect(303, `/dashboard/${params.tenantId}/asistente`);
  }

  const phone = url.searchParams.get("chat");

  const [simulations, usage, versions, opened] = await Promise.all([
    readApi<Conversation[]>(fetch, "/api/simulator/conversations"),
    readApi<AssistantUsage>(fetch, "/api/assistant/usage"),
    readApi<AssistantVersions>(fetch, "/api/assistant/settings"),
    phone
      ? readApi<Simulation>(
          fetch,
          `/api/simulator/conversation/${encodeURIComponent(phone)}`,
        )
      : null,
  ]);

  return {
    simulations,
    usage,
    hasDraft: versions.draft !== null,
    opened,
  };
};
