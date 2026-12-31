import type { ApiToken, Profile } from "#lib/components/account/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [{ user }, tokens] = await Promise.all([
    readApi<{ user: Profile }>(fetch, "/api/auth/me"),
    readApi<ApiToken[]>(fetch, "/api/auth/tokens"),
  ]);
  return { profile: user, tokens };
};
