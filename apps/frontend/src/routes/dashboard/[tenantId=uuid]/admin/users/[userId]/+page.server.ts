import { error } from "@sveltejs/kit";
import type { Member } from "#lib/components/admin/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch, params }) => {
  const { users } = await readApi<{ users: Member[] }>(
    fetch,
    "/api/admin/users",
  );
  const member = users.find(({ id }) => id === params.userId);
  if (!member) error(404, "Esta persona no está en el equipo.");

  return { member };
};
