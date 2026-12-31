import { Hono } from "hono";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type {
  Audience,
  CampaignSummary,
  MessageTemplate,
  ParamBinding,
} from "@vendeya/types";
import { newId } from "@vendeya/utils";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import campaignRoutes from "../src/routes/campaigns.ts";
import { getAll, run } from "./helpers/db.ts";
import { fakeGraph } from "./helpers/graph.ts";
import {
  createMember,
  createTenantFixture,
  type TenantFixture,
} from "./helpers/tenancy.ts";
import { sweepAt } from "./helpers/turn.ts";

const app = new Hono();
app.use("/api/*", requireAuth);
app.route("/api/campaigns", campaignRoutes);
app.onError(errorHandler);

const NAME: ParamBinding = { kind: "field", field: "customer_name" };
const TOTAL: ParamBinding = { kind: "field", field: "order_total" };
const EVERYONE: Audience = { kind: "all" };

type Refusal = { error: string; code: string; detail?: string };

let tenant: TenantFixture;
let graph: ReturnType<typeof fakeGraph>;
let call: (method: string, path: string, body?: unknown) => Promise<Response>;

beforeEach(async () => {
  tenant = await createTenantFixture("Campañas");
  await run("UPDATE channel_accounts SET waba_id = 'waba-1' WHERE id = ?", [
    tenant.channelAccountId,
  ]);

  const { userId } = await createMember({ tenantId: tenant.tenantId }, "admin");
  const token = generateSessionToken();
  await createSession(token, userId, tenant.tenantId);
  call = async (method, path, body) =>
    await app.request(`/api/campaigns${path}`, {
      method,
      headers: {
        Cookie: `session=${token}`,
        "X-Tenant-Id": tenant.tenantId,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  graph = fakeGraph();
  graph.respondWith((send) =>
    send.path.endsWith("/message_templates")
      ? Response.json({ id: `meta-${newId()}`, status: "APPROVED" })
      : Response.json({ messages: [{ id: `wamid.${newId()}` }] }),
  );
});

afterEach(() => graph.restore());

async function json<T>(response: Response, status: number): Promise<T> {
  expect(response.status, await response.clone().text()).toBe(status);
  return (await response.json()) as T;
}

function template(body: string, params: ParamBinding[] = []) {
  return { name: "aviso", language: "es", category: "utility", body, params };
}

async function register(
  body: string,
  params?: ParamBinding[],
): Promise<MessageTemplate> {
  return json(await call("POST", "/templates", template(body, params)), 201);
}

function campaign(templateId: string, audience: Audience = EVERYONE) {
  return { name: "Aviso", template_id: templateId, audience };
}

async function schedule(
  templateId: string,
  audience?: Audience,
): Promise<CampaignSummary> {
  return json(await call("POST", "", campaign(templateId, audience)), 201);
}

async function addCustomers(count: number): Promise<void> {
  const customers = Array.from({ length: count }, (_, i) => ({
    id: newId(),
    name: `Cliente ${i}`,
    phone: `519001${10_000 + i}`,
  }));

  await run(
    `INSERT INTO customers (id, tenant_id, name, phone)
     SELECT value ->> 'id', ?, value ->> 'name', value ->> 'phone' FROM json_each(?)`,
    [tenant.tenantId, JSON.stringify(customers)],
  );
}

async function sentBodies(): Promise<string[]> {
  const rows = await getAll<{ content: string }>(
    "SELECT content FROM messages WHERE tenant_id = ? ORDER BY content",
    [tenant.tenantId],
  );
  return rows.map((row) => row.content);
}

describe("registering a template", () => {
  it("shows Meta one example per parameter", async () => {
    await register("Hola {{1}}, {{2}} para ti.", [
      NAME,
      { kind: "text", text: "20% menos" },
    ]);

    expect(graph.sends[0]!.payload.components).toEqual([
      {
        type: "BODY",
        text: "Hola {{1}}, {{2}} para ti.",
        example: { body_text: [["Lucía Flores", "20% menos"]] },
      },
    ]);
  });

  it("accepts a body without parameters", async () => {
    await register("Hoy abrimos hasta las 8.");

    expect(graph.sends[0]!.payload.components).toEqual([
      { type: "BODY", text: "Hoy abrimos hasta las 8." },
    ]);
  });

  it.each([
    ["a gap in the numbers", "Hola {{1}} y {{3}}.", [NAME, NAME]],
    ["a parameter at the start", "{{1}}, hola.", [NAME]],
    ["a parameter at the end", "Hola {{1}}", [NAME]],
    ["a parameter nobody bound", "Hola {{1}}.", []],
  ])("refuses %s before it asks Meta", async (_, body, params) => {
    await json(await call("POST", "/templates", template(body, params)), 400);
    expect(graph.sends).toHaveLength(0);
  });

  it("refuses a name already registered in that language", async () => {
    await register("Hola {{1}}.", [NAME]);

    const refusal = await json<Refusal>(
      await call("POST", "/templates", template("Otro {{1}}.", [NAME])),
      409,
    );
    expect(refusal.code).toBe("name_taken");
    expect(graph.sends).toHaveLength(1);
  });

  it("says when no number is connected to register with", async () => {
    await run("UPDATE channel_accounts SET waba_id = NULL WHERE id = ?", [
      tenant.channelAccountId,
    ]);

    const refusal = await json<Refusal>(
      await call("POST", "/templates", template("Hola {{1}}.", [NAME])),
      409,
    );
    expect(refusal.code).toBe("no_channel_account");
  });

  it("passes on Meta's own explanation of a refusal", async () => {
    const detail = "La plantilla tiene demasiadas variables.";
    graph.respondWith(() =>
      Response.json(
        { error: { code: 100, message: "Bad", error_user_msg: detail } },
        { status: 400 },
      ),
    );

    const refusal = await json<Refusal>(
      await call("POST", "/templates", template("Hola {{1}}.", [NAME])),
      502,
    );
    expect(refusal).toMatchObject({ code: "meta_refused", detail });
  });
});

describe("sending a campaign", () => {
  it("fills each parameter by its number", async () => {
    await addCustomers(1);
    const { id } = await register("Hola {{2}}: {{1}}. ¡Gracias, {{2}}!", [
      { kind: "text", text: "envío gratis" },
      NAME,
    ]);

    await schedule(id);
    await sweepAt();

    expect(await sentBodies()).toEqual([
      "Hola Cliente 0: envío gratis. ¡Gracias, Cliente 0!",
    ]);
  });

  it("names a customer whose phone was pasted", async () => {
    await addCustomers(1);
    const { id } = await register("Hola {{1}}.", [NAME]);

    await schedule(id, { kind: "phones", phones: ["51900110000"] });
    await sweepAt();

    expect(await sentBodies()).toEqual(["Hola Cliente 0."]);
  });

  it("refuses a template that names an order", async () => {
    const { id } = await register("Tu pedido suma {{1}} en total.", [TOTAL]);

    const refusal = await json<Refusal>(
      await call("POST", "", campaign(id)),
      409,
    );
    expect(refusal.code).toBe("template_needs_order");
  });

  it("lists more recipients than one statement can bind", async () => {
    await addCustomers(120);
    const { id } = await register("Hola {{1}}.", [NAME]);

    await schedule(id);
    await sweepAt();

    const [listed] = await json<CampaignSummary[]>(await call("GET", ""), 200);
    expect(listed!.status).not.toBe("failed");
    expect(listed!.results.targeted).toBe(120);
  });

  it("finishes when nobody is in the audience", async () => {
    const { id } = await register("Hola {{1}}.", [NAME]);

    await schedule(id);
    await sweepAt();
    await sweepAt();

    const [listed] = await json<CampaignSummary[]>(await call("GET", ""), 200);
    expect(listed).toMatchObject({ status: "sent", results: { targeted: 0 } });
  });

  it("counts each campaign's own recipients", async () => {
    await addCustomers(2);
    const { id } = await register("Hola {{1}}.", [NAME]);

    const everyone = await schedule(id);
    const one = await schedule(id, { kind: "phones", phones: ["51900110001"] });
    await sweepAt();

    const listed = await json<CampaignSummary[]>(await call("GET", ""), 200);
    const targeted = Object.fromEntries(
      listed.map((row) => [row.id, row.results.targeted]),
    );
    expect(targeted).toEqual({ [everyone.id]: 2, [one.id]: 1 });
  });
});

it("refuses an inactive reminder whose template names an order", async () => {
  const { id } = await register("Tu pedido suma {{1}} en total.", [TOTAL]);

  const refusal = await json<Refusal>(
    await call("PUT", "/settings/reminders", {
      abandoned_cart: { enabled: true, hours: 24, template_id: id },
      inactive: { enabled: true, days: 60, template_id: id },
      marketing_min_interval_days: 7,
    }),
    409,
  );
  expect(refusal.code).toBe("template_needs_order");
});
