import { redirect } from "@sveltejs/kit";
import { rememberSignup } from "#lib/server/signup-state.js";
import type { RequestHandler } from "./$types";

/** Opens Meta's dialog, where the person picks the number to connect. */
export const GET: RequestHandler = async ({ cookies, fetch, params }) => {
  const response = await fetch("/api/admin/channels/whatsapp/dialog", {
    method: "POST",
  }).catch(() => null);

  if (!response?.ok) {
    redirect(
      303,
      `/dashboard/${params.tenantId}/admin/channels/conectar?problema=unavailable`,
    );
  }

  const { url, state } = await response.json<{ url: string; state: string }>();
  rememberSignup(cookies, { tenantId: params.tenantId, state });
  redirect(303, url);
};
