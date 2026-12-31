/** How many rows a list shows at a time. */
export const PAGE_SIZE = 25;

export type ListQuery = { query: string; page: number };

/** The search and page a list's address asks for. A page it cannot read is the first. */
export function listQuery(params: URLSearchParams): ListQuery {
  const page = Number(params.get("page"));

  return {
    query: params.get("search")?.trim() ?? "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** The same search and page as the API takes them. */
export function apiParams({ query, page }: ListQuery): URLSearchParams {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (query) params.set("search", query);

  return params;
}
