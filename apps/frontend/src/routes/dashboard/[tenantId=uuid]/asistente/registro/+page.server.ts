import type { AssistantCall } from "@vendeya/types";
import { redirect } from "@sveltejs/kit";
import { apiParams, listQuery, PAGE_SIZE } from "#lib/server/list-query.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

/** A prompt holds the customer's messages, so only the people who tune the assistant read it. */
export const load: PageServerLoad = async ({ locals, params, url, fetch }) => {
  if (locals.user?.role !== "admin" && locals.user?.role !== "developer") {
    redirect(303, `/dashboard/${params.tenantId}/asistente`);
  }

  const view = listQuery(url.searchParams);
  const isFailed = url.searchParams.has("fallaron");

  const query = apiParams(view);
  if (isFailed) query.set("status", "error");

  const { calls, total } = await readApi<{
    calls: AssistantCall[];
    total: number;
  }>(fetch, `/api/assistant/calls?${query}`);

  return { calls, total, view, isFailed, pageSize: PAGE_SIZE };
};
