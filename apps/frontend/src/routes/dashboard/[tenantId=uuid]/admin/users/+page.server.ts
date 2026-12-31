import type { Invitation, Member } from "#lib/components/admin/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [{ users }, { invitations }] = await Promise.all([
    readApi<{ users: Member[] }>(fetch, "/api/admin/users"),
    readApi<{ invitations: Invitation[] }>(fetch, "/api/admin/invitations"),
  ]);

  return { members: users, invitations };
};
