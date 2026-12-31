import { Hono } from "hono";
import type { PendingWork } from "@vendeya/types";
import { countWaiting } from "../domains/conversations/read.ts";
import { OrderReads } from "../domains/orders/index.ts";
import { activeTenantId, requireTenantScope } from "../middleware/auth.ts";
import { assignedAgentScope } from "../platform/auth/scope.ts";

const app = new Hono();

/** The menu asks this every few seconds, so it counts and lists nothing. */
app.get("/", requireTenantScope, async (c) => {
  const scope = c.get("scope");

  const [chats, orders] = await Promise.all([
    countWaiting(scope),
    OrderReads.count(
      activeTenantId(c),
      { queue: "confirm" },
      assignedAgentScope(scope),
    ),
  ]);

  return c.json({ chats, orders } satisfies PendingWork);
});

export default app;
