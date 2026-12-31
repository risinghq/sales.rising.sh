/**
 * The report routes answer an invalid date with 400 and a short
 * message, and cut their days in America/Lima whatever zone the server is in.
 */

import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
  afterEach,
  vi,
} from "vitest";
import process from "node:process";
import { Hono } from "hono";
import * as XLSX from "xlsx";
import { run } from "./helpers/db.ts";
import { handOff } from "../src/conversation/store.ts";
import { TenantSecrets } from "../src/domains/settings/tenant-secrets.ts";

import {
  createMember,
  createTenantFixture,
  fileOrder,
  insertConversation,
  insertInbound,
  insertUser,
  type TenantFixture,
} from "./helpers/tenancy.ts";
import type { ReportSummary } from "@vendeya/types";

import { requireAuth } from "../src/middleware/auth.ts";
import { errorHandler } from "../src/middleware/error.ts";
import {
  createSession,
  generateSessionToken,
} from "../src/platform/auth/session.ts";
import reportRoutes from "../src/routes/reports.ts";
import platformRoutes from "../src/routes/platform.ts";

const CUSTOMER = "51900333444";

function buildApp() {
  const app = new Hono();
  app.use("/api/*", requireAuth);
  app.route("/api/reports", reportRoutes);
  app.route("/api/platform", platformRoutes);
  app.onError(errorHandler);
  return app;
}

async function login(
  tenant: TenantFixture,
  role: "admin" | "sales_agent" = "admin",
): Promise<Record<string, string>> {
  const { userId } = await createMember(tenant, role);
  const token = generateSessionToken();
  await createSession(token, userId, tenant.tenantId);
  return { Cookie: `session=${token}`, "X-Tenant-Id": tenant.tenantId };
}

/** The first sheet of a downloaded workbook, one object per row. */
async function sheetRows(res: Response): Promise<Record<string, unknown>[]> {
  const workbook = XLSX.read(await res.arrayBuffer(), { type: "array" });
  const [name] = workbook.SheetNames;
  return XLSX.utils.sheet_to_json(workbook.Sheets[name ?? ""] ?? {});
}

describe("report routes", () => {
  const originalTz = process.env.TZ;
  let app: ReturnType<typeof buildApp>;
  let tenant: TenantFixture;
  let auth: Record<string, string>;

  const get = (path: string, headers: Record<string, string> = auth) =>
    app.request(path, { headers });

  const customerWrote = (at: number): Promise<void> =>
    insertInbound(tenant.ref(CUSTOMER), at);

  beforeAll(async () => {
    process.env.TZ = "UTC";
  });

  afterAll(async () => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  beforeEach(async () => {
    app = buildApp();
    tenant = await createTenantFixture("report-routes");
    await insertConversation(tenant.ref(CUSTOMER));
    auth = await login(tenant);
  });

  afterEach(async () => {
    vi.useRealTimers();
  });

  describe("an invalid date", () => {
    it.each([
      [
        "/api/reports/activity?startDate=garbage",
        "startDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
      [
        "/api/reports/activity?startDate=2026-03-01&endDate=2026-13-01",
        "endDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
      [
        "/api/reports/orders?startDate=garbage",
        "startDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
      [
        "/api/reports/orders?startDate=2026-03-01&endDate=nope",
        "endDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
      [
        "/api/reports/orders?startDate=2026-04-31T00:00:00-05:00",
        "startDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
    ])("answers 400 with a short message: %s", async (path, message) => {
      const res = await get(path);

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: message });
    });
  });

  describe("the activity report", () => {
    it("says in words why a conversation went to a person", async () => {
      await customerWrote(Date.parse("2026-09-19T09:00:00-05:00"));
      await handOff(tenant.ref(CUSTOMER), "turn_failed");

      const [row] = await sheetRows(
        await get(
          "/api/reports/activity?startDate=2026-09-19&endDate=2026-09-19",
        ),
      );

      expect(row?.["Motivo de derivación"]).toBe(
        "El asistente no pudo responder al cliente",
      );
    });

    it("keeps a customer who wrote again after the range, with the messages inside it", async () => {
      await customerWrote(Date.parse("2026-09-19T09:00:00-05:00"));
      await customerWrote(Date.parse("2026-09-19T10:00:00-05:00"));
      await customerWrote(Date.parse("2026-09-25T10:00:00-05:00"));

      const rows = await sheetRows(
        await get(
          "/api/reports/activity?startDate=2026-09-19&endDate=2026-09-19",
        ),
      );

      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ Teléfono: CUSTOMER, Mensajes: 2 });
      expect(rows[0]?.["Último mensaje"]).toMatch(/^19\/9\/2026, 10:00/);
    });

    it("is today in Lima when no range is given", async () => {
      // 22:00 on the 19th in Lima, already the 20th in UTC.
      vi.setSystemTime(new Date("2026-09-20T03:00:00.000Z"));

      const res = await get("/api/reports/activity");

      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Disposition")).toBe(
        'attachment; filename="reporte-actividad-2026-09-19-a-2026-09-19.xlsx"',
      );
    });

    it("covers Lima days and is named for them", async () => {
      await customerWrote(Date.parse("2026-03-10T23:30:00-05:00"));

      const res = await get(
        "/api/reports/activity?startDate=2026-03-09&endDate=2026-03-10",
      );

      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Disposition")).toBe(
        'attachment; filename="reporte-actividad-2026-03-09-a-2026-03-10.xlsx"',
      );
      expect(await sheetRows(res)).toHaveLength(1);
    });

    it("leaves out the next Lima day", async () => {
      await customerWrote(Date.parse("2026-03-11T00:00:00-05:00"));

      const res = await get(
        "/api/reports/activity?startDate=2026-03-09&endDate=2026-03-10",
      );

      expect(await sheetRows(res)).toHaveLength(0);
    });
  });

  describe("the orders report", () => {
    it("is named for the Lima days asked for", async () => {
      const res = await get(
        "/api/reports/orders?startDate=2026-03-09&endDate=2026-03-10",
      );

      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Disposition")).toBe(
        'attachment; filename="reporte-ordenes-2026-03-09-a-2026-03-10.xlsx"',
      );
    });

    it("writes amounts as numbers a spreadsheet can add up", async () => {
      await fileOrder(tenant.ref(CUSTOMER), { amountCents: 12050 });

      const [row] = await sheetRows(await get("/api/reports/orders"));

      expect(row).toMatchObject({ "Total (S/)": 120.5, "Pagado (S/)": 0 });
    });
  });

  describe("the summary", () => {
    const at = (iso: string) => Date.parse(iso);

    const inbound = (phone: string, createdAt: number, ref = tenant) =>
      insertInbound(ref.ref(phone), createdAt);

    async function order(
      createdAt: number,
      options: {
        amountCents?: number;
        cancelled?: boolean;
        staff?: boolean;
      } = {},
      ref = tenant,
    ) {
      const filed = await fileOrder(ref.ref(CUSTOMER), {
        amountCents: options.amountCents,
        createdBy: options.staff ? (await createMember(ref)).userId : undefined,
      });
      await run(`UPDATE orders SET created_at = ?, status = ? WHERE id = ?`, [
        createdAt,
        options.cancelled ? "cancelled" : "confirmed",
        filed.id,
      ]);
    }

    async function modelCall(
      createdAt: number,
      model: string,
      tokens: [number, number],
      ref = tenant,
      status = "success",
    ) {
      await run(
        `INSERT INTO llm_calls
           (id, tenant_id, channel_account_id, phone_number, operation, model,
            prompt, user_message, status, tokens_prompt, tokens_completion, created_at)
         VALUES (?, ?, ?, ?, 'assistant_turn', ?, '', '', ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          ref.tenantId,
          ref.channelAccountId,
          CUSTOMER,
          model,
          status,
          tokens[0],
          tokens[1],
          createdAt,
        ],
      );
    }

    it("sums contacts, orders and AI spend over the Lima days asked for", async () => {
      const other = "51900555666";
      await insertConversation(tenant.ref(other));
      const simulated = "51900777888";
      await insertConversation(tenant.ref(simulated), { isSimulation: true });

      // Two messages from one customer on one day are one contact.
      await inbound(CUSTOMER, at("2026-05-01T09:00:00-05:00"));
      await inbound(CUSTOMER, at("2026-05-01T23:59:59-05:00"));
      await inbound(CUSTOMER, at("2026-05-02T10:00:00-05:00"));
      await inbound(other, at("2026-05-02T00:00:00-05:00"));
      await inbound(simulated, at("2026-05-02T10:00:00-05:00"));
      // Outside the range.
      await inbound(other, at("2026-04-30T23:59:59-05:00"));

      await order(at("2026-05-01T12:00:00-05:00"), { amountCents: 10000 });
      await order(at("2026-05-02T12:00:00-05:00"), {
        amountCents: 5000,
        staff: true,
      });
      await order(at("2026-05-02T13:00:00-05:00"), {
        amountCents: 99900,
        cancelled: true,
      });
      await order(at("2026-05-03T00:00:00-05:00"), { amountCents: 77700 });

      await modelCall(
        at("2026-05-01T09:00:01-05:00"),
        "gpt-5-mini",
        [1_000_000, 100_000],
      );
      await modelCall(
        at("2026-05-02T09:00:01-05:00"),
        "gpt-4o-legacy",
        [500, 50],
      );

      const res = await get(
        "/api/reports/summary?startDate=2026-05-01&endDate=2026-05-02",
      );

      expect(res.status).toBe(200);
      const summary = (await res.json()) as ReportSummary;
      expect(summary.startDate).toBe("2026-05-01");
      expect(summary.endDate).toBe("2026-05-02");
      expect(summary.contacts).toBe(2);
      expect(summary.orders).toEqual({
        count: 2,
        cancelled: 1,
        revenueCents: 15000,
        averageCents: 7500,
        fromAssistant: 1,
        assistantRevenueCents: 10000,
        buyers: 1,
      });
      expect(summary.ai).toEqual({
        calls: 2,
        errors: 0,
        tokensPrompt: 1_000_500,
        tokensCompletion: 100_050,
        // 1M prompt tokens at 0.25 and 100k completion tokens at 2 per million.
        costUsd: 0.45,
        unpricedCalls: 1,
      });
      expect(summary.days).toEqual([
        { date: "2026-05-01", contacts: 1, orders: 1, revenueCents: 10000 },
        { date: "2026-05-02", contacts: 2, orders: 1, revenueCents: 5000 },
      ]);
      expect(summary.topProducts).toEqual([
        { name: "Producto de prueba", quantity: 2, revenueCents: 15000 },
      ]);
      expect(summary.businesses).toBeNull();
    });

    it("leaves out another business", async () => {
      const other = await createTenantFixture("report-routes-other");
      await insertConversation(other.ref(CUSTOMER));
      await inbound(CUSTOMER, at("2026-06-01T10:00:00-05:00"), other);
      await order(at("2026-06-01T11:00:00-05:00"), {}, other);

      const summary = (await (
        await get(
          "/api/reports/summary?startDate=2026-06-01&endDate=2026-06-01",
        )
      ).json()) as ReportSummary;

      expect(summary.contacts).toBe(0);
      expect(summary.orders.count).toBe(0);
    });

    it("gives the operator a line per business on the platform summary", async () => {
      const other = await createTenantFixture("report-routes-second");
      await insertConversation(other.ref(CUSTOMER));
      await inbound(CUSTOMER, at("2026-07-01T10:00:00-05:00"));
      await inbound(CUSTOMER, at("2026-07-01T10:00:00-05:00"), other);
      await order(
        at("2026-07-01T11:00:00-05:00"),
        { amountCents: 2000 },
        other,
      );
      await modelCall(at("2026-07-01T10:00:01-05:00"), "gpt-5", [0, 100_000]);
      await modelCall(
        at("2026-07-01T10:00:02-05:00"),
        "gpt-5",
        [0, 0],
        other,
        "error",
      );
      await TenantSecrets.set(tenant.tenantId, "openai_api_key", "sk-test");

      const operator = await insertUser({ isPlatformOperator: true });
      const token = generateSessionToken();
      await createSession(token, operator, null);

      const summary = (await (
        await get(
          "/api/platform/summary?startDate=2026-07-01&endDate=2026-07-01",
          { Cookie: `session=${token}` },
        )
      ).json()) as ReportSummary;

      const line = (id: string) =>
        summary.businesses?.find((business) => business.tenantId === id);
      expect(line(tenant.tenantId)).toMatchObject({
        name: "report-routes",
        contacts: 1,
        orders: 0,
        aiCalls: 1,
        aiErrors: 0,
        aiCostUsd: 1,
        hasOpenAiKey: true,
      });
      expect(line(other.tenantId)).toMatchObject({
        contacts: 1,
        orders: 1,
        revenueCents: 2000,
        aiCalls: 1,
        aiErrors: 1,
        hasOpenAiKey: false,
      });
      expect(summary.contacts).toBeGreaterThanOrEqual(2);
    });

    it.each([
      [
        "/api/reports/summary?startDate=2026-05-02&endDate=2026-05-01",
        "endDate must not be before startDate",
      ],
      [
        "/api/reports/summary?startDate=2025-01-01&endDate=2026-01-02",
        "the range must be at most 366 days",
      ],
      [
        "/api/reports/summary?startDate=garbage",
        "startDate must be YYYY-MM-DD or an ISO timestamp with a zone",
      ],
    ])("answers 400 for %s", async (path, message) => {
      const res = await get(path);

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: message });
    });
  });

  describe("access", () => {
    it("still turns away a role that may not read reports", async () => {
      const agent = await login(tenant, "sales_agent");

      expect((await get("/api/reports/activity", agent)).status).toBe(403);
      expect((await get("/api/reports/summary", agent)).status).toBe(403);
    });

    it("keeps the platform summary to operators", async () => {
      expect((await get("/api/platform/summary")).status).toBe(403);
    });

    it("answers the business summary only inside a business", async () => {
      const operator = await insertUser({ isPlatformOperator: true });
      const token = generateSessionToken();
      await createSession(token, operator, null);
      const cookie = { Cookie: `session=${token}` };

      expect((await get("/api/reports/summary", cookie)).status).toBe(403);
      const named = await get("/api/reports/summary", {
        ...cookie,
        "X-Tenant-Id": tenant.tenantId,
      });
      expect(named.status).toBe(200);
      expect(((await named.json()) as ReportSummary).businesses).toBeNull();
    });

    it("still needs a session", async () => {
      expect((await get("/api/reports/activity", {})).status).toBe(401);
    });
  });
});
