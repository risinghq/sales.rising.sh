import { readApi } from "#lib/server/read-api.js";
import type { PayPage } from "#lib/utils/pay-page.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch, params }) => ({
  pay: await readApi<PayPage>(
    fetch,
    `/api/pay/${encodeURIComponent(params.chargeId)}`,
  ),
});
