import { error } from "@sveltejs/kit";
import {
  ORDER_QUEUES,
  type OrderMetrics,
  type OrderPage,
  type OrderQueue,
} from "@vendeya/types";
import type { PageServerLoad } from "./$types";

const PAGE_SIZE = 25;

type OrdersView = { queue: OrderQueue | null; search: string; page: number };

/** What the page's URL asks for. A value it cannot read falls back to all orders. */
function viewOf(params: URLSearchParams): OrdersView {
  const page = Number(params.get("page"));

  return {
    queue: ORDER_QUEUES.find((queue) => queue === params.get("queue")) ?? null,
    search: params.get("search")?.trim() ?? "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

function apiQuery({ queue, search, page }: OrdersView): URLSearchParams {
  const query = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (queue) query.set("queue", queue);
  if (search) query.set("search", search);

  return query;
}

export const load: PageServerLoad = async ({ url, cookies, fetch }) => {
  const view = viewOf(url.searchParams);
  const sessionToken = cookies.get("session");
  if (!sessionToken) {
    return { orders: [], total: 0, counts: null, view, pageSize: PAGE_SIZE };
  }

  const headers = { cookie: `session=${sessionToken}` };
  const [ordersRes, metricsRes] = await Promise.all([
    fetch(`/api/orders?${apiQuery(view)}`, { headers }),
    fetch("/api/orders/metrics", { headers }),
  ]);

  // An empty list would tell the seller there is nothing to do.
  if (!ordersRes.ok) error(502, "No pudimos cargar los pedidos.");

  const { orders, total } = await ordersRes.json<OrderPage>();
  const counts = metricsRes.ok
    ? (await metricsRes.json<OrderMetrics>()).byQueue
    : null;

  return { orders, total, counts, view, pageSize: PAGE_SIZE };
};
