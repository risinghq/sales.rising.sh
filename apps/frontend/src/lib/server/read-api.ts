import { error, type RequestEvent } from "@sveltejs/kit";

/**
 * The backend's answer to a page's load. A failure stops the load with the
 * nearest error page, since an empty list would tell the seller there is
 * nothing to do. A page that can do without the answer catches it.
 *
 * SvelteKit sends the session's cookie along, and hooks.server.ts the business.
 */
export async function readApi<T>(
  fetch: RequestEvent["fetch"],
  path: string,
): Promise<T> {
  const response = await fetch(path).catch(() => null);

  if (response?.ok) return response.json<T>();
  if (response?.status === 404) error(404, "No encontramos lo que buscas.");
  error(502, "No pudimos cargar esta página.");
}
