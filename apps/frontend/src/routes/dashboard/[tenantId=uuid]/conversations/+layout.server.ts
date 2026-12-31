import type { ConversationListItem } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { LayoutServerLoad } from "./$types";

/** Both the inbox and an open conversation show the list. */
export const load: LayoutServerLoad = async ({ fetch }) => ({
  conversations: await readApi<ConversationListItem[]>(
    fetch,
    "/api/conversations",
  ),
});
