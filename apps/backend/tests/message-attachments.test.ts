/**
 * A file a customer sends reaches the assistant and the staff. Each test
 * delivers it over the signed webhook, with Meta holding the bytes.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import { getAll, getOne } from "./helpers/db.ts";
import { fakeGraph, withAccessToken } from "./helpers/graph.ts";
import { type FakeModel, fakeModel, withOpenAiKey } from "./helpers/model.ts";
import {
  createMember,
  createTenantFixture,
  type TenantFixture,
} from "./helpers/tenancy.ts";
import { backendFetch, quietWindowPasses } from "./helpers/turn.ts";
import { inboundMessage, signedWebhookRequest } from "./helpers/webhook.ts";

const CUSTOMER = "51987000333";
const FILE = new TextEncoder().encode("0123456789");
const FILE_BASE64 = btoa("0123456789");

let graph: ReturnType<typeof fakeGraph>;
let model: FakeModel;
let tenant: TenantFixture;

beforeEach(async () => {
  graph = fakeGraph();
  model = fakeModel();
  tenant = await createTenantFixture("attachments");
  await withAccessToken(tenant);
  await withOpenAiKey(tenant.tenantId);
});

afterEach(() => {
  model.restore();
  graph.restore();
});

type Media = { id: string; mime_type: string } & Record<string, unknown>;

async function customerSends(
  type: "image" | "audio" | "document",
  media: Media,
) {
  const sentAt = Date.now() - 11 * 60 * 1000;
  const response = await backendFetch(
    "/api/webhook",
    await signedWebhookRequest(
      inboundMessage(tenant.phoneNumberId, {
        from: CUSTOMER,
        id: `wamid-${crypto.randomUUID()}`,
        timestamp: String(Math.floor(sentAt / 1000)),
        type,
        [type]: media,
      }),
    ),
  );
  expect(response.status).toBe(200);
}

const turn = () => quietWindowPasses(tenant.ref(CUSTOMER));

/** What the model was last shown from the customer. */
const lastCustomerMessage = () =>
  model.requests[0]?.messages.findLast(({ role }) => role === "user")?.content;

async function inboundText(): Promise<string | undefined> {
  const row = await getOne<{ content: string }>(
    "SELECT content FROM messages WHERE tenant_id = ? AND direction = 'inbound'",
    [tenant.tenantId],
  );
  return row?.content;
}

describe("the assistant", () => {
  it("sees a photo with its caption", async () => {
    graph.holdsMedia("photo", FILE);
    await customerSends("image", {
      id: "photo",
      mime_type: "image/jpeg",
      caption: "¿la tienen?",
    });
    await turn();

    expect(lastCustomerMessage()).toEqual([
      { type: "text", text: expect.stringContaining("[Foto] ¿la tienen?") },
      {
        type: "image_url",
        image_url: expect.objectContaining({
          url: `data:image/jpeg;base64,${FILE_BASE64}`,
        }),
      },
    ]);
  });

  it("reads the words of a voice note, which stay in the message", async () => {
    graph.holdsMedia("note", FILE);
    model.hears("quiero dos cocinas");
    await customerSends("audio", {
      id: "note",
      mime_type: "audio/ogg; codecs=opus",
    });
    await turn();

    expect(lastCustomerMessage()).toContain("quiero dos cocinas");
    expect(await inboundText()).toBe("[Nota de voz] quiero dos cocinas");
  });

  it("answers when neither the file nor its words can be had", async () => {
    graph.holdsMedia("noise", FILE);
    await customerSends("image", { id: "gone", mime_type: "image/jpeg" });
    await customerSends("audio", { id: "noise", mime_type: "audio/ogg" });
    await turn();

    expect(graph.textsTo(CUSTOMER)).toHaveLength(1);
    expect(
      await getAll(
        "SELECT content FROM messages WHERE tenant_id = ? AND direction = 'inbound' ORDER BY content",
        [tenant.tenantId],
      ),
    ).toEqual([{ content: "[Foto]" }, { content: "[Nota de voz]" }]);
  });
});

describe("staff", () => {
  /** A file's address as the page writes it: a tag can send only the cookie. */
  async function openFile(
    member: TenantFixture,
    headers: Record<string, string> = {},
  ) {
    const { userId } = await createMember(member, "admin");
    const token = generateSessionToken();
    await createSession(token, userId, member.tenantId);
    const attachment = await getOne<{ id: string }>(
      "SELECT id FROM message_attachments WHERE tenant_id = ?",
      [tenant.tenantId],
    );
    const query = new URLSearchParams({
      channel: tenant.channelAccountId,
      business: member.tenantId,
    });
    return backendFetch(
      `/api/conversations/${CUSTOMER}/attachments/${attachment?.id}?${query}`,
      { headers: { Cookie: `session=${token}`, ...headers } },
    );
  }

  it("opens a photo, whole or in part", async () => {
    graph.holdsMedia("photo", FILE);
    await customerSends("image", { id: "photo", mime_type: "image/jpeg" });

    const whole = await openFile(tenant);
    expect(whole.status).toBe(200);
    expect(whole.headers.get("content-type")).toBe("image/jpeg");
    expect(await whole.text()).toBe("0123456789");

    const part = await openFile(tenant, { Range: "bytes=2-4" });
    expect(part.status).toBe(206);
    expect(part.headers.get("content-range")).toBe("bytes 2-4/10");
    expect(await part.text()).toBe("234");
  });

  it("opens a file whose first copy failed", async () => {
    await customerSends("image", { id: "late", mime_type: "image/jpeg" });
    expect((await openFile(tenant)).status).toBe(502);

    graph.holdsMedia("late", FILE);
    expect((await openFile(tenant)).status).toBe(200);
  });

  it("downloads a page a customer sent instead of running it", async () => {
    graph.holdsMedia("page", FILE);
    await customerSends("document", {
      id: "page",
      mime_type: "text/html",
      filename: "pedido.html",
    });

    const response = await openFile(tenant);
    expect(response.headers.get("content-type")).toBe(
      "application/octet-stream",
    );
    expect(response.headers.get("content-disposition")).toMatch(/^attachment/);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    await response.body?.cancel();
  });

  it("of another business finds nothing", async () => {
    graph.holdsMedia("photo", FILE);
    await customerSends("image", { id: "photo", mime_type: "image/jpeg" });

    const other = await createTenantFixture("attachments-other");
    expect((await openFile(other)).status).toBe(404);
  });
});
