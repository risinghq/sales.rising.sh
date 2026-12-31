import type { Customer, CustomerAddress, OrderPage } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, fetch }) => {
  const id = encodeURIComponent(params.customerId);

  const [customer, addresses, { orders, total }, { optedOut }] =
    await Promise.all([
      readApi<Customer>(fetch, `/api/customers/${id}`),
      readApi<CustomerAddress[]>(fetch, `/api/customers/${id}/addresses`),
      readApi<OrderPage>(fetch, `/api/orders?customer_id=${id}`),
      readApi<{ optedOut: boolean }>(
        fetch,
        `/api/campaigns/customers/${id}/opt-out`,
      ),
    ]);

  return { customer, addresses, orders, orderCount: total, optedOut };
};
