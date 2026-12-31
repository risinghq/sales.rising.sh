import type { CommentReplySettings } from "@vendeya/types";
import type { ChannelAccount } from "#lib/components/admin/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const { accounts } = await readApi<{ accounts: ChannelAccount[] }>(
    fetch,
    "/api/admin/channels",
  );
  // The simulator's own account is not one customers write to.
  const real = accounts.filter(
    ({ channel_type }) => channel_type !== "simulator",
  );

  const hasInstagram = real.some(
    ({ channel_type }) => channel_type === "instagram",
  );
  const comments = hasInstagram
    ? await readApi<CommentReplySettings>(
        fetch,
        "/api/admin/instagram/comments",
      )
    : null;

  return { accounts: real, comments };
};
