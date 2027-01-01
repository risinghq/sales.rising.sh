import { env } from "cloudflare:workers";
import type { Context, Next } from "hono";

export async function securityHeaders(c: Context, next: Next) {
  await next();

  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("X-XSS-Protection", "1; mode=block");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
}

/**
 * Requests per client address, counted by a rate-limit binding so every isolate
 * shares the count. Cloudflare sets `cf-connecting-ip` on every request that
 * reaches the edge. A request without it, such as one in a test, is counted
 * under one shared key.
 */
const limitedBy = (name: string, limiter: () => RateLimit) =>
  async function rateLimiter(c: Context, next: Next) {
    const client = c.req.header("cf-connecting-ip") || "unknown";
    const { success } = await limiter().limit({ key: `${name}:${client}` });

    if (!success) {
      return c.json({ error: "Rate limit exceeded", code: "too_many" }, 429);
    }

    await next();
  };

export const loginRateLimiter = limitedBy("login", () => env.LOGIN_LIMITER);
export const demoRateLimiter = limitedBy("demo", () => env.DEMO_LIMITER);
