/**
 * What customers get from the assistant changes only by publishing. Until then
 * a change is a draft. Any member reads both; an admin, developer or
 * supervisor changes them.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { Hono } from "hono";
import { ASSISTANT_MODELS, type AssistantVersions } from "@vendeya/types";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import assistantRoutes from "../src/routes/assistant.ts";
import { StockService } from "../src/domains/stock/index.ts";
import { createMember, createTenantFixture } from "./helpers/tenancy.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/assistant", assistantRoutes);
app.onError(errorHandler);

type Caller = (
  method: string,
  path: "settings" | "draft" | "publish",
  body?: unknown,
) => Promise<Response>;

async function callerAs(
  tenantId: string,
  role: "admin" | "sales_agent",
): Promise<Caller> {
  const { userId } = await createMember({ tenantId }, role);
  const token = generateSessionToken();
  await createSession(token, userId, tenantId);
  return async (method, path, body) =>
    await app.request(`/api/assistant/${path}`, {
      method,
      headers: {
        Cookie: `session=${token}`,
        "X-Tenant-Id": tenantId,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
}

async function versions(response: Response): Promise<AssistantVersions> {
  expect(response.status, await response.clone().text()).toBe(200);
  return (await response.json()) as AssistantVersions;
}

describe("the assistant's settings", () => {
  let tenantId: string;
  let admin: Caller;

  const read = async () => versions(await admin("GET", "settings"));
  const saveDraft = async (fields: Record<string, unknown>) =>
    versions(await admin("PUT", "draft", fields));
  const publish = async (draft: AssistantVersions["draft"]) =>
    versions(await admin("POST", "publish", { saved_at: draft?.updated_at }));

  beforeEach(async () => {
    ({ tenantId } = await createTenantFixture("assistant-settings"));
    admin = await callerAs(tenantId, "admin");
  });

  it("start published at the defaults, with no draft", async () => {
    expect(await read()).toEqual({
      published: {
        instructions: "",
        faq: "",
        policies: "",
        model: ASSISTANT_MODELS[0],
        stock_location_id: null,
        updated_at: null,
      },
      draft: null,
    });
  });

  it("gather changes in a draft and leave the published ones alone", async () => {
    await saveDraft({ instructions: "  Trata de usted.  ", faq: "En 48 h" });
    const { published, draft } = await saveDraft({ model: "gpt-5" });

    expect(draft).toMatchObject({
      instructions: "Trata de usted.",
      faq: "En 48 h",
      model: "gpt-5",
      updated_at: expect.any(Number),
    });
    expect(published).toMatchObject({ instructions: "", updated_at: null });
  });

  it("publish the draft, the first time and over an earlier one", async () => {
    await publish((await saveDraft({ faq: "En 48 h" })).draft);
    const after = await publish(
      (await saveDraft({ policies: "7 días" })).draft,
    );

    expect(after).toMatchObject({
      published: { faq: "En 48 h", policies: "7 días" },
      draft: null,
    });
  });

  it("refuse to publish a draft saved again since it was read", async () => {
    const seen = await saveDraft({ faq: "uno" });
    await new Promise((resolve) => setTimeout(resolve, 2));
    await saveDraft({ faq: "dos" });

    const response = await admin("POST", "publish", {
      saved_at: seen.draft?.updated_at,
    });

    expect(response.status).toBe(409);
    expect(await read()).toMatchObject({
      published: { faq: "" },
      draft: { faq: "dos" },
    });
  });

  it("drop a draft on request, or when it matches what is published", async () => {
    await saveDraft({ faq: "uno" });
    expect((await saveDraft({ faq: "" })).draft).toBeNull();

    await saveDraft({ faq: "dos" });
    const after = await versions(await admin("DELETE", "draft"));
    expect(after).toMatchObject({ published: { faq: "" }, draft: null });
  });

  it("refuse an unknown model and another business's location", async () => {
    expect((await admin("PUT", "draft", { model: "gpt-2" })).status).toBe(400);

    const other = await createTenantFixture("assistant-settings-other");
    const elsewhere = await StockService.createLocation(other.tenantId, "Otro");
    expect(
      (await admin("PUT", "draft", { stock_location_id: elsewhere!.id }))
        .status,
    ).toBe(400);

    const own = await StockService.createLocation(tenantId, "Tienda");
    const { draft } = await saveDraft({ stock_location_id: own!.id });
    expect(draft?.stock_location_id).toBe(own!.id);
  });

  it("are read but not changed by a sales agent", async () => {
    const { draft } = await saveDraft({ faq: "x" });
    const agent = await callerAs(tenantId, "sales_agent");

    expect((await agent("GET", "settings")).status).toBe(200);
    expect((await agent("PUT", "draft", { faq: "y" })).status).toBe(403);
    expect((await agent("DELETE", "draft")).status).toBe(403);
    expect(
      (await agent("POST", "publish", { saved_at: draft?.updated_at })).status,
    ).toBe(403);
  });

  it("belong to one business", async () => {
    const { draft } = await saveDraft({ faq: "solo aquí" });
    const other = await createTenantFixture("assistant-settings-third");
    const otherAdmin = await callerAs(other.tenantId, "admin");

    const response = await otherAdmin("POST", "publish", {
      saved_at: draft?.updated_at,
    });

    expect(response.status).toBe(409);
    expect(await versions(await otherAdmin("GET", "settings"))).toMatchObject({
      published: { faq: "" },
      draft: null,
    });
  });
});
