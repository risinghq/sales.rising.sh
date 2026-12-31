import type { RequestEvent } from "@sveltejs/kit";
import type { ReportSummary } from "@vendeya/types";
import { lastDays, reportDays } from "#lib/components/reports/period.js";
import { readApi } from "./read-api.js";

/** The summary at `path` over the period the page's address names. */
export async function readReport(
  { fetch, url }: Pick<RequestEvent, "fetch" | "url">,
  path: string,
) {
  const days = reportDays(url);
  const [startDate, endDate] = lastDays(days);
  const range = new URLSearchParams({ startDate, endDate });

  return {
    days,
    summary: await readApi<ReportSummary>(fetch, `${path}?${range}`),
  };
}
