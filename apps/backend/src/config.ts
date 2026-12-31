import { env } from "cloudflare:workers";

/**
 * The address the outside world reaches the dashboard at, with no trailing
 * slash: CORS compares the origin exactly, and links append a path. The
 * backend's routes share it, so it is also the origin of `/media`.
 */
export function publicOrigin(): string {
  return (env.PUBLIC_URL?.trim() || "http://localhost:5173").replace(
    /\/+$/,
    "",
  );
}

/**
 * The secret of the Meta app businesses connect WhatsApp through, or null. It
 * is optional, so it is not in the generated `Env`.
 */
export function metaAppSecret(): string | null {
  return (env as { META_APP_SECRET?: string }).META_APP_SECRET?.trim() || null;
}

export function isProduction(): boolean {
  return env.ENVIRONMENT === "production";
}
