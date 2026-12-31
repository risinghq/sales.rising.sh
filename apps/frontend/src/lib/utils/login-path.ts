const PANEL = "/dashboard";

/** The login page that returns to `from`, the page a signed-out person opened. */
export function loginPath(from: URL): string {
  const wanted = from.pathname + from.search;
  return wanted === PANEL
    ? "/login"
    : `/login?${new URLSearchParams({ next: wanted })}`;
}

/**
 * Where a login leads. `next` comes from the address bar, so only a page of
 * the panel counts: a crafted link must not send someone to another site.
 */
export function afterLogin(next: string | null): string {
  const base = "http://panel.invalid";
  if (!next || !URL.canParse(next, base)) return PANEL;

  const { origin, pathname, search } = new URL(next, base);
  const isInPanel = pathname === PANEL || pathname.startsWith(`${PANEL}/`);
  return origin === base && isInPanel ? pathname + search : PANEL;
}
