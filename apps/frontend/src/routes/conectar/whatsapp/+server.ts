import { redirect } from "@sveltejs/kit";
import { takeSignup } from "#lib/server/signup-state.js";
import { TENANT_HEADER } from "#lib/utils/api.js";
import type { SignupProblem } from "#lib/utils/signup-problems.js";
import type { RequestHandler } from "./$types";

type Connected = { accounts: unknown[]; problem: SignupProblem | null };

/** Meta sends the person back here, with a code when they shared a number. */
export const GET: RequestHandler = async ({ cookies, fetch, url }) => {
  const signup = takeSignup(cookies);
  if (!signup) redirect(303, "/dashboard");

  const numbers = `/dashboard/${signup.tenantId}/admin/channels`;
  function stop(problem: SignupProblem): never {
    redirect(303, `${numbers}/conectar?problema=${problem}`);
  }

  if (url.searchParams.get("state") !== signup.state) stop("expired");
  const code = url.searchParams.get("code");
  if (!code) stop("cancelled");

  // The address carries no business, so the header is set by hand.
  const response = await fetch("/api/admin/channels/whatsapp/connect", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [TENANT_HEADER]: signup.tenantId,
    },
    body: JSON.stringify({ code }),
  }).catch(() => null);
  if (!response?.ok) stop("meta_failed");

  const { accounts, problem } = await response.json<Connected>();
  if (problem && accounts.length === 0) stop(problem);

  // A number that was kept but not activated is finished from the list.
  const result = problem
    ? `problema=${problem}`
    : `conectados=${accounts.length}`;
  redirect(303, `${numbers}?${result}`);
};
