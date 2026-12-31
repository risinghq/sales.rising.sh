import type { Cookies } from "@sveltejs/kit";

/**
 * Meta sends the person back to one address for every business. This cookie
 * remembers which business asked and proves the answer is to that request.
 */
const COOKIE = "__Host-whatsapp-signup";

// Longer than the dialog takes, even when the person creates an account in it.
const LIFETIME_SECONDS = 30 * 60;

export type SignupState = { tenantId: string; state: string };

export function rememberSignup(
  cookies: Cookies,
  { tenantId, state }: SignupState,
): void {
  cookies.set(COOKIE, `${tenantId}.${state}`, {
    path: "/",
    secure: true,
    httpOnly: true,
    // Meta returns by a top-level navigation, which "strict" would leave out.
    sameSite: "lax",
    maxAge: LIFETIME_SECONDS,
  });
}

/** Reads the signup under way and forgets it, so an answer counts once. */
export function takeSignup(cookies: Cookies): SignupState | null {
  const [tenantId, state] = cookies.get(COOKIE)?.split(".") ?? [];
  cookies.delete(COOKIE, { path: "/", secure: true });

  return tenantId && state ? { tenantId, state } : null;
}
