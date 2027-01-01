import { Hono } from "hono";
import { answerDemo } from "../domains/demo/index.ts";
import { parseDemo } from "../domains/demo/request.ts";
import { reserveDemoAnswer } from "../domains/demo/usage.ts";
import { jsonObject } from "../lib/http.ts";
import { createLogger } from "../lib/logger.ts";
import { demoRateLimiter } from "../middleware/security.ts";

const logger = createLogger("demo");

/**
 * The chat on the public pages, with no login. It stores nothing of what the
 * visitor writes: each request carries the whole chat and its sample catalog.
 */
const demo = new Hono();

demo.post("/", demoRateLimiter, async (c) => {
  const body = await jsonObject(c);
  const request = body ? parseDemo(body) : "the body must be a JSON object";
  if (typeof request === "string") return c.json({ error: request }, 400);

  if (!(await reserveDemoAnswer())) {
    return c.json({ error: "No answers left today", code: "demo_paused" }, 503);
  }

  try {
    return c.json(await answerDemo(request));
  } catch (error) {
    logger.warn({ error }, "The demo got no answer from the model");
    return c.json({ error: "The model failed", code: "demo_failed" }, 502);
  }
});

export default demo;
