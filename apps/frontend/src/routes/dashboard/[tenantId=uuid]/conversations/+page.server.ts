import type { Conversation } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => ({
  conversations: await readApi<Conversation[]>(fetch, "/api/conversations"),
});
