import type { PendingWork } from "@vendeya/types";
import { PENDING_WORK } from "#lib/state/pending-work.js";
import { readApi } from "#lib/server/read-api.js";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ depends, fetch, params }) => {
  depends(PENDING_WORK);
  // The business comes from the page's address, so another one loads afresh.
  void params.tenantId;

  // A page is still useful without its menu's counts.
  const pending = await readApi<PendingWork>(fetch, "/api/pending").catch(
    () => null,
  );
  return { pending };
};
