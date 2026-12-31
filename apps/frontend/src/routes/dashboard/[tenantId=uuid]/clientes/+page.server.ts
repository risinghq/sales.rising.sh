import type { CustomerPage } from "@vendeya/types";
import { apiParams, listQuery, PAGE_SIZE } from "#lib/server/list-query.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url, fetch }) => {
  const view = listQuery(url.searchParams);
  const { customers, total } = await readApi<CustomerPage>(
    fetch,
    `/api/customers?${apiParams(view)}`,
  );

  return { customers, total, view, pageSize: PAGE_SIZE };
};
