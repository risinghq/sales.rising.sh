import type { CustomerSummary } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

/** The list reads at most this many; a search narrows it. */
const LIMIT = 100;

export const load: PageServerLoad = async ({ url, fetch }) => {
  const search = url.searchParams.get("q") ?? "";
  const query = new URLSearchParams({ limit: String(LIMIT) });
  if (search) query.set("search", search);

  const customers = await readApi<CustomerSummary[]>(
    fetch,
    `/api/customers?${query}`,
  );

  return { customers, search, limit: LIMIT };
};
