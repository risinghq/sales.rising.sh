/**
 * The menu's counts say how much work waits for a person. Each one matches the
 * list it leads to, and counts only what the reader may see.
 */

import { beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import type { ConversationListItem, PendingWork } from "@vendeya/types";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import conversationRoutes from "../src/routes/conversations.ts";
import pendingRoutes from "../src/routes/pending.ts";
import { run } from "./helpers/db.ts";
import {
  createMember,
  createTenantFixture,
  fileOrder,
  insertConversation,
  type TenantFixture,
} from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/conversations", conversationRoutes);
app.route("/api/pending", pendingRoutes);
app.onError(errorHandler);

const UNASSIGNED = "51900000001";
const OFFERED = "51900000002";
const TAKEN = "51900000003";
const WITH_ASSISTANT = "51900000004";
const SIMULATED = "51900000005";

describe("the work that waits for a person", () => {
  let tenant: TenantFixture;
  let agentId: string;

  async function get<T>(
    path: string,
    userId: string,
    { tenantId }: TenantFixture = tenant,
  ): Promise<T> {
    const token = generateSessionToken();
    await createSession(token, userId, tenantId);
    const response = await app.request(path, {
      headers: { Cookie: `session=${token}`, "X-Tenant-Id": tenantId },
    });
    expect(response.ok, await response.clone().text()).toBe(true);
    return (await response.json()) as T;
  }

  const waitingFor = async (userId: string) =>
    (await get<ConversationListItem[]>("/api/conversations?waiting=1", userId))
      .map((conversation) => conversation.phone_number)
      .toSorted();

  beforeEach(async () => {
    tenant = await createTenantFixture("pending-work");
    agentId = (await createMember(tenant, "sales_agent")).userId;

    const held = { status: "human_takeover" };
    await insertConversation(tenant.ref(UNASSIGNED), held);
    await insertConversation(tenant.ref(OFFERED), {
      ...held,
      assignedAgent: agentId,
    });
    await run(
      "UPDATE conversations SET assignment_notified_at = ? WHERE phone_number = ?",
      [Date.now(), OFFERED],
    );
    await insertConversation(tenant.ref(TAKEN), {
      ...held,
      assignedAgent: agentId,
    });
    await insertConversation(tenant.ref(WITH_ASSISTANT));
    await insertConversation(tenant.ref(SIMULATED), {
      ...held,
      isSimulation: true,
    });

    await fileOrder(tenant.ref(UNASSIGNED), { name: "Ana", amountCents: 1000 });
  });

  it("counts chats nobody has taken and orders to confirm", async () => {
    const { userId } = await createMember(tenant, "admin");

    expect(await waitingFor(userId)).toEqual([UNASSIGNED, OFFERED]);
    expect(await get<PendingWork>("/api/pending", userId)).toEqual({
      chats: 2,
      orders: 1,
    });
  });

  it("leaves out what belongs to another sales agent", async () => {
    const { userId } = await createMember(tenant, "sales_agent");

    expect(await waitingFor(userId)).toEqual([UNASSIGNED]);
    expect(await get<PendingWork>("/api/pending", userId)).toEqual({
      chats: 1,
      orders: 0,
    });
  });

  it("counts nothing from another business", async () => {
    const other = await createTenantFixture("pending-other");
    const { userId } = await createMember(other, "admin");

    expect(await get<PendingWork>("/api/pending", userId, other)).toEqual({
      chats: 0,
      orders: 0,
    });
  });
});
