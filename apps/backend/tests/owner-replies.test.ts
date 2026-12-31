/**
 * The owner of a number that also lives on their phone answers from there. The
 * reply arrives as a webhook, and the assistant leaves the conversation.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAll, getOne } from "./helpers/db.ts";
import { fakeGraph } from "./helpers/graph.ts";
import { createTenantFixture, type TenantFixture } from "./helpers/tenancy.ts";
import { backendFetch, deliver, quietWindowPasses } from "./helpers/turn.ts";
import { signedWebhookRequest } from "./helpers/webhook.ts";

const CUSTOMER = "51900555020";

describe("the owner answers from their phone", () => {
  let tenant: TenantFixture;
  let graph: ReturnType<typeof fakeGraph>;

  const ownerWrites = async (id: string, message: Record<string, unknown>) =>
    backendFetch(
      "/api/webhook",
      await signedWebhookRequest({
        object: "whatsapp_business_account",
        entry: [
          {
            id: "waba-test",
            changes: [
              {
                field: "smb_message_echoes",
                value: {
                  metadata: { phone_number_id: tenant.phoneNumberId },
                  message_echoes: [{ id, to: CUSTOMER, ...message }],
                },
              },
            ],
          },
        ],
      }),
    );

  const text = (body: string) => ({ type: "text", text: { body } });

  const outbound = () =>
    getAll<{ content: string }>(
      `SELECT content FROM messages
       WHERE tenant_id = ? AND phone_number = ? AND direction = 'outbound'`,
      [tenant.tenantId, CUSTOMER],
    );

  const conversation = () =>
    getOne<{ status: string; handover_reason: string | null }>(
      `SELECT status, handover_reason FROM conversations
       WHERE tenant_id = ? AND phone_number = ?`,
      [tenant.tenantId, CUSTOMER],
    );

  beforeEach(async () => {
    tenant = await createTenantFixture("Shop with a phone");
    graph = fakeGraph();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("stops the assistant from answering the waiting customer too", async () => {
    await deliver(tenant.phoneNumberId, CUSTOMER, "¿tienen talla M?");

    const response = await ownerWrites(
      "wamid-owner-1",
      text("Sí, te separo una"),
    );
    await quietWindowPasses(tenant.ref(CUSTOMER));

    expect(response.status).toBe(200);
    expect(await outbound()).toEqual([{ content: "Sí, te separo una" }]);
    expect(
      graph.sends.filter(({ payload }) => payload.type === "text"),
    ).toEqual([]);
    expect(await conversation()).toEqual({
      status: "human_takeover",
      handover_reason: "owner_replied",
    });
  });

  it("records a reply once when Meta delivers it twice", async () => {
    await ownerWrites("wamid-owner-2", text("Hola"));
    await ownerWrites("wamid-owner-2", text("Hola"));

    expect(await outbound()).toHaveLength(1);
  });

  it("keeps the assistant on when the owner only reacts", async () => {
    await deliver(tenant.phoneNumberId, CUSTOMER, "gracias");
    await ownerWrites("wamid-owner-3", {
      type: "reaction",
      reaction: { emoji: "👍" },
    });

    expect(await conversation()).toMatchObject({ status: "active" });
  });
});
