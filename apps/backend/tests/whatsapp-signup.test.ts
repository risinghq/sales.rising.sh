/**
 * A business connects its own WhatsApp: it shares a number in Meta's dialog
 * and the number starts working here. Every test calls the real routes; the
 * only fake is Meta.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TEST_BINDINGS } from "./bindings.ts";
import { getAll, getOne } from "./helpers/db.ts";
import {
  createMember,
  createTenantFixture,
  insertTenant,
} from "./helpers/tenancy.ts";
import { backendFetch } from "./helpers/turn.ts";
import { inboundText, signWebhookBody } from "./helpers/webhook.ts";
import { ChannelAccountService } from "../src/domains/channels/accounts.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";

const CUSTOMER = "51900555010";
const BUSINESS_TOKEN = "token-of-the-business";

type SharedNumber = { id: string; display_phone_number: string };
type GraphPost = { path: string; body: Record<string, unknown> };

/** Meta, with one WhatsApp account holding `numbers`. */
function fakeMeta(numbers: SharedNumber[]) {
  const posts: GraphPost[] = [];
  const meta = {
    posts,
    codeIsValid: true,
    isOnBizApp: false,
    /** The error code `register` answers with, or null when it accepts. */
    registerRefusal: null as number | null,
  };

  function read(path: string): Response {
    if (path === "oauth/access_token") {
      return meta.codeIsValid
        ? Response.json({ access_token: BUSINESS_TOKEN })
        : Response.json({ error: { code: 100 } }, { status: 400 });
    }
    if (path === "debug_token") {
      return Response.json({
        data: {
          is_valid: true,
          granular_scopes: [
            { scope: "whatsapp_business_management", target_ids: ["waba-1"] },
          ],
        },
      });
    }
    if (path === "waba-1/phone_numbers")
      return Response.json({ data: numbers });
    return Response.json({ is_on_biz_app: meta.isOnBizApp });
  }

  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin !== TEST_BINDINGS.GRAPH_API_BASE_URL) {
      throw new Error(`Unexpected fetch to ${request.url}`);
    }
    const path = url.pathname.split("/").slice(2).join("/");
    if (request.method === "GET") return read(path);

    posts.push({ path, body: await request.json() });
    const isRefused = path.endsWith("/register") && meta.registerRefusal;
    return isRefused
      ? Response.json(
          { error: { code: meta.registerRefusal } },
          { status: 400 },
        )
      : Response.json({ success: true });
  });

  return meta;
}

const sharedNumber = (): SharedNumber => ({
  id: `shared-${crypto.randomUUID().slice(0, 8)}`,
  display_phone_number: "+51 999 111 222",
});

describe("a business connects its own WhatsApp", () => {
  let tenantId: string;
  let headers: Record<string, string>;

  async function signIn(role: "admin" | "sales_agent") {
    const { userId } = await createMember({ tenantId }, role);
    const token = generateSessionToken();
    await createSession(token, userId);
    headers = {
      Cookie: `session=${token}`,
      "X-Tenant-Id": tenantId,
      "Content-Type": "application/json",
    };
  }

  const connect = () =>
    backendFetch("/api/admin/channels/whatsapp/connect", {
      method: "POST",
      headers,
      body: JSON.stringify({ code: "code-from-meta" }),
    });

  const stored = (phoneNumberId: string) =>
    getOne<{ id: string; tenant_id: string; status: string }>(
      "SELECT id, tenant_id, status FROM channel_accounts WHERE phone_number_id = ?",
      [phoneNumberId],
    );

  beforeEach(async () => {
    tenantId = await insertTenant();
    await signIn("admin");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends the person to Meta's dialog and back to this site", async () => {
    const response = await backendFetch("/api/admin/channels/whatsapp/dialog", {
      method: "POST",
      headers,
    });

    const { url, state } = await response.json<{
      url: string;
      state: string;
    }>();
    const query = new URL(url).searchParams;
    expect(query.get("state")).toBe(state);
    expect(query.get("client_id")).toBe(TEST_BINDINGS.META_APP_ID);
    expect(query.get("redirect_uri")).toMatch(/\/conectar\/whatsapp$/);
    expect(url).not.toContain(TEST_BINDINGS.META_APP_SECRET);
  });

  it("is only for the business's admins", async () => {
    await signIn("sales_agent");
    expect((await connect()).status).toBe(403);
  });

  it("answers on a shared number as soon as it is connected", async () => {
    const number = sharedNumber();
    const meta = fakeMeta([number]);

    const answer = await (await connect()).json<{
      accounts: Record<string, unknown>[];
      problem: string | null;
    }>();

    expect(answer.problem).toBeNull();
    expect(answer.accounts).toMatchObject([
      { status: "active", connection: "signup", has_access_token: true },
    ]);
    expect(JSON.stringify(answer)).not.toContain(BUSINESS_TOKEN);
    expect(meta.posts.map(({ path }) => path)).toEqual([
      "waba-1/subscribed_apps",
      `${number.id}/register`,
    ]);
    expect(meta.posts[0]?.body.override_callback_uri).toMatch(
      /\/api\/webhook$/,
    );
    expect(meta.posts[1]?.body.pin).toMatch(/^\d{6}$/);

    // The platform's app signs what customers write to it.
    const delivery = JSON.stringify(inboundText(number.id, CUSTOMER, "hola"));
    const received = await backendFetch("/api/webhook", {
      method: "POST",
      headers: {
        "X-Hub-Signature-256": await signWebhookBody(
          delivery,
          TEST_BINDINGS.META_APP_SECRET,
        ),
      },
      body: delivery,
    });
    expect(received.status).toBe(200);
  });

  it("leaves a number that stays on the phone as the phone registered it", async () => {
    const number = sharedNumber();
    const meta = fakeMeta([number]);
    meta.isOnBizApp = true;

    await connect();

    expect(meta.posts.map(({ path }) => path)).toEqual([
      "waba-1/subscribed_apps",
    ]);
    expect(await stored(number.id)).toMatchObject({ status: "active" });
  });

  it("lets the person choose among several numbers", async () => {
    const numbers = [sharedNumber(), sharedNumber()];
    const meta = fakeMeta(numbers);

    await connect();

    expect(meta.posts).toEqual([]);
    const chosen = await stored(numbers[0]!.id);
    expect(chosen).toMatchObject({ status: "pending" });

    const activated = await backendFetch(`/api/admin/channels/${chosen!.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status: "active" }),
    });
    expect(activated.status).toBe(200);
    expect(await stored(numbers[0]!.id)).toMatchObject({ status: "active" });
    expect(await stored(numbers[1]!.id)).toMatchObject({ status: "pending" });
  });

  it("keeps a number with its own PIN until Meta accepts it", async () => {
    const number = sharedNumber();
    const meta = fakeMeta([number]);
    meta.registerRefusal = 133005;

    const answer = await (await connect()).json<{ problem: string }>();
    expect(answer.problem).toBe("pin_needed");
    const account = await stored(number.id);
    expect(account).toMatchObject({ status: "pending" });

    const activate = () =>
      backendFetch(`/api/admin/channels/${account!.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: "active" }),
      });
    const refused = await activate();
    expect(refused.status).toBe(502);
    expect(await refused.json()).toMatchObject({ code: "pin_needed" });

    meta.registerRefusal = null;
    expect((await activate()).status).toBe(200);
    expect(await stored(number.id)).toMatchObject({ status: "active" });
  });

  it("never takes a number from another business", async () => {
    const other = await createTenantFixture("Other business");
    const meta = fakeMeta([{ ...sharedNumber(), id: other.phoneNumberId }]);

    const answer = await (await connect()).json();

    expect(answer).toEqual({ accounts: [], problem: "taken" });
    expect(meta.posts).toEqual([]);
    const account = await ChannelAccountService.getByPhoneNumberId(
      other.phoneNumberId,
    );
    expect(account?.tenant_id).toBe(other.tenantId);
    expect(await ChannelAccountService.getAccessToken(account!)).toBe(
      "test-access-token",
    );
  });

  it("stores nothing when the code has expired", async () => {
    const meta = fakeMeta([sharedNumber()]);
    meta.codeIsValid = false;

    expect(await (await connect()).json()).toEqual({
      accounts: [],
      problem: "expired",
    });
    expect(
      await getAll("SELECT id FROM channel_accounts WHERE tenant_id = ?", [
        tenantId,
      ]),
    ).toEqual([]);
  });
});
