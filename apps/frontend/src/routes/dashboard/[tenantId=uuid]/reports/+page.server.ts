import { redirect } from "@sveltejs/kit";
import { readReport } from "#lib/server/read-report.js";
import type { PageServerLoad } from "./$types";

const REPORT_ROLES = ["admin", "developer", "supervisor"];

export const load: PageServerLoad = ({ locals, params, fetch, url }) => {
  if (!locals.user?.role || !REPORT_ROLES.includes(locals.user.role)) {
    redirect(303, `/dashboard/${params.tenantId}`);
  }

  return readReport({ fetch, url }, "/api/reports/summary");
};
