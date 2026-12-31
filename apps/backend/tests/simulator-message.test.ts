/**
 * The simulator answers in the request, with no queue to retry the turn. A turn
 * that throws before it is recorded tells the caller instead of reporting the
 * message as processed, and a business without an OpenAI key is told so before
 * any turn runs.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";

import { getAll } from "./helpers/db.ts";
import { requireAuth } from "../src/middleware/auth.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import { MessageStore } from "../src/adapters/whatsapp/message-store.ts";
import { handOff } from "../src/conversation/store.ts";
import { AssistantSettingsService } from "../src/domains/assistant/settings.ts";
import simulatorRoutes from "../src/routes/simulator.ts";
import { type FakeModel, fakeModel, withOpenAiKey } from "./helpers/model.ts";
import {
  createMember,
  insertConversation,
  insertTenant,
  simulatorRef,
} from "./helpers/tenancy.ts";

const SIMULATOR_PHONE = "51999999999";

describe("a simulated message", () => {
  let app: Hono;
  let tenantId: string;
  let cookie: string;
  let model: FakeModel;

  // The business has no WhatsApp number: the simulator must not need one.
  beforeEach(async () => {
    app = new Hono();
    app.use("/api/*", requireAuth);
    app.route("/api/simulator", simulatorRoutes);

    tenantId = await insertTenant("simulator-failed-turn");
    await insertConversation(await simulatorRef(tenantId, SIMULATOR_PHONE), {
      isSimulation: true,
    });

    const token = generateSessionToken();
    await createSession(
      token,
      (await createMember({ tenantId }, "admin")).userId,
      tenantId,
    );
    cookie = `session=${token}`;
    model = fakeModel();
  });

  afterEach(() => {
    model.restore();
  });

  function send(body: Record<string, unknown> = {}) {
    return app.request("/api/simulator/message", {
      method: "POST",
      headers: {
        Cookie: cookie,
        "X-Tenant-Id": tenantId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phoneNumber: SIMULATOR_PHONE,
        message: "mmm lo voy a pensar",
        ...body,
      }),
    });
  }

  it("answers 409 while the business has no OpenAI key", async () => {
    const response = await send();

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "no_openai_key" });
    expect(model.requests).toHaveLength(0);
  });

  it("reports whether the business has an OpenAI key", async () => {
    const status = async () => {
      const response = await app.request("/api/simulator/status", {
        headers: { Cookie: cookie, "X-Tenant-Id": tenantId },
      });
      return response.json();
    };

    expect(await status()).toEqual({ hasOpenAiKey: false });
    await withOpenAiKey(tenantId);
    expect(await status()).toEqual({ hasOpenAiKey: true });
  });

  it("records the assistant's reply in the conversation", async () => {
    await withOpenAiKey(tenantId);
    model.says("Claro, aquí estaré.");

    const response = await send();

    expect(await response.json()).toEqual({ status: "processed" });
    const messages = await getAll<{ direction: string; content: string }>(
      "SELECT direction, content FROM messages WHERE tenant_id = ? ORDER BY created_at, id",
      [tenantId],
    );
    expect(messages).toEqual([
      { direction: "inbound", content: "mmm lo voy a pensar" },
      { direction: "outbound", content: "Claro, aquí estaré." },
    ]);
  });

  it("tries the draft of the assistant's settings", async () => {
    await withOpenAiKey(tenantId);
    await AssistantSettingsService.saveDraft(
      tenantId,
      { instructions: "Ofrece la garantía." },
      null,
    );

    await send();

    expect(model.requests[0]!.messages[0]!.content).toContain(
      "Ofrece la garantía.",
    );
  });

  it("answers failed with the reason when the model fails", async () => {
    await withOpenAiKey(tenantId);
    model.fails();

    const response = await send();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      status: "failed",
      error: "The assistant model did not answer",
    });
  });

  it("drops the message of a failed turn, so sending it again is not a repeat", async () => {
    await withOpenAiKey(tenantId);
    model.fails();

    await send();

    expect(
      await getAll("SELECT id FROM messages WHERE tenant_id = ?", [tenantId]),
    ).toEqual([]);
  });

  it("sends a message again in place of itself and all that followed", async () => {
    await withOpenAiKey(tenantId);
    const ref = await simulatorRef(tenantId, SIMULATOR_PHONE);
    await MessageStore.log(ref, "inbound", "text", "hola");
    const replaced = await MessageStore.log(ref, "inbound", "text", "un polo");
    await MessageStore.log(ref, "outbound", "text", "¿Qué talla?");
    await handOff(ref, "Pidió una persona");
    model.says("Tenemos dos casacas.");

    const response = await send({ replaces: replaced, message: "una casaca" });

    expect(response.status).toBe(200);
    expect(
      (await MessageStore.getHistory(ref)).map(({ content }) => content),
    ).toEqual(["Tenemos dos casacas.", "una casaca", "hola"]);
  });

  it("replaces only a message the customer wrote in that simulation", async () => {
    await withOpenAiKey(tenantId);
    const ref = await simulatorRef(tenantId, SIMULATOR_PHONE);
    const elsewhere = await simulatorRef(tenantId, "51900000009");
    await insertConversation(elsewhere, { isSimulation: true });
    const reply = await MessageStore.log(ref, "outbound", "text", "Hola");
    const other = await MessageStore.log(elsewhere, "inbound", "text", "Hola");

    const statuses = [
      (await send({ replaces: reply })).status,
      (await send({ replaces: other })).status,
    ];

    expect(statuses).toEqual([404, 404]);
    expect(await MessageStore.getHistory(ref)).toHaveLength(1);
    expect(await MessageStore.getHistory(elsewhere)).toHaveLength(1);
  });

  it("answers 404 for a simulation that does not exist, and creates none", async () => {
    const response = await app.request(
      "/api/simulator/conversation/51900000077",
      { headers: { Cookie: cookie, "X-Tenant-Id": tenantId } },
    );

    expect(response.status).toBe(404);
    expect(
      await getAll(
        "SELECT phone_number FROM conversations WHERE tenant_id = ?",
        [tenantId],
      ),
    ).toEqual([{ phone_number: SIMULATOR_PHONE }]);
  });

  it("creates a simulation with no WhatsApp number", async () => {
    const response = await app.request("/api/simulator/conversations", {
      method: "POST",
      headers: {
        Cookie: cookie,
        "X-Tenant-Id": tenantId,
        "Content-Type": "application/json",
      },
      body: "{}",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ is_simulation: 1 });
  });
});
