import { readReport } from "#lib/server/read-report.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = (event) =>
  readReport(event, "/api/platform/summary");
