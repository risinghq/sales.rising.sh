import type {
  Audience,
  Campaign,
  CampaignResults,
  CampaignSummary,
  ParamBinding,
} from "@vendeya/types";
import { needsOrder } from "@vendeya/types";
import { newId } from "@vendeya/utils";
import { sql } from "kysely";
import { db, inOpenTenants, tenantScope } from "../../db/index.ts";
import { ChannelAccountService } from "../channels/accounts.ts";
import { createLogger } from "../../lib/logger.ts";
import { resolveAudience, type AudienceTarget } from "./audience.ts";
import { enqueueTemplate } from "./send.ts";
import { TemplateService } from "./templates.ts";

const logger = createLogger("campaigns");

/** Recipients settled per dispatch pass; a bigger campaign drains over sweeps. */
const DISPATCH_BUDGET = 200;

const DAY_MS = 24 * 60 * 60 * 1000;
/** Orders are credited to a campaign for a week after its send. */
export const ATTRIBUTION_DAYS = 7;

function rowToCampaign(row: Record<string, unknown>): Campaign {
  return {
    ...row,
    audience: JSON.parse(row.audience as string),
    params: JSON.parse((row.params as string) ?? "[]"),
  } as Campaign;
}

const NO_RESULTS: CampaignResults = {
  targeted: 0,
  sent: 0,
  delivered: 0,
  read: 0,
  failed: 0,
  skipped: 0,
  replied: 0,
  orders: 0,
  orders_total_cents: 0,
};

/** How each campaign's recipients stand, by campaign id. */
async function recipientCounts(tenantId: string, campaignId?: string) {
  // Meta accepted a send when its messages row carries Meta's id.
  const isSent = sql`r.status IN ('sent', 'delivered', 'read') OR m.whatsapp_message_id IS NOT NULL`;
  const count = (condition: ReturnType<typeof sql>) =>
    sql<number>`COUNT(CASE WHEN ${condition} THEN 1 END)`;

  const rows = await db
    .selectFrom("campaign_recipients as r")
    .leftJoin("messages as m", (j) =>
      j
        .onRef("m.id", "=", "r.message_id")
        .onRef("m.tenant_id", "=", "r.tenant_id"),
    )
    .select([
      "r.campaign_id",
      sql<number>`COUNT(*)`.as("targeted"),
      count(isSent).as("sent"),
      count(sql`r.status IN ('delivered', 'read')`).as("delivered"),
      count(sql`r.status = 'read'`).as("read"),
      count(sql`r.status = 'failed' OR m.status = 'failed'`).as("failed"),
      count(sql`r.status = 'skipped'`).as("skipped"),
      count(sql`r.replied_at IS NOT NULL`).as("replied"),
    ])
    .where("r.tenant_id", "=", tenantId)
    .$if(campaignId !== undefined, (q) =>
      q.where("r.campaign_id", "=", campaignId!),
    )
    .groupBy("r.campaign_id")
    .execute();

  return new Map(
    rows.map(({ campaign_id, ...counts }) => [campaign_id, counts]),
  );
}

/** The orders each campaign's recipients filed in the week after its send. */
async function creditedOrders(tenantId: string, campaignId?: string) {
  const rows = await db
    .selectFrom("campaigns as c")
    .innerJoin("orders as o", (j) =>
      j
        .onRef("o.tenant_id", "=", "c.tenant_id")
        .onRef("o.created_at", ">=", "c.sent_at")
        .on(
          sql<boolean>`o.created_at <= c.sent_at + ${ATTRIBUTION_DAYS * DAY_MS}`,
        ),
    )
    .select([
      "c.id",
      sql<number>`COUNT(*)`.as("orders"),
      sql<number>`COALESCE(SUM(o.total_cents), 0)`.as("orders_total_cents"),
    ])
    .where("c.tenant_id", "=", tenantId)
    .$if(campaignId !== undefined, (q) => q.where("c.id", "=", campaignId!))
    .where((eb) =>
      eb.exists(
        eb
          .selectFrom("campaign_recipients as r")
          .select("r.id")
          .whereRef("r.customer_id", "=", "o.customer_id")
          .whereRef("r.campaign_id", "=", "c.id")
          .where("r.tenant_id", "=", tenantId)
          .where("r.status", "<>", "skipped"),
      ),
    )
    .groupBy("c.id")
    .execute();

  return new Map(rows.map(({ id, ...credit }) => [id, credit]));
}

async function withResults(
  tenantId: string,
  rows: Record<string, unknown>[],
  campaignId?: string,
): Promise<CampaignSummary[]> {
  const [counts, credits] = await Promise.all([
    recipientCounts(tenantId, campaignId),
    creditedOrders(tenantId, campaignId),
  ]);

  return rows.map((row) => {
    const campaign = rowToCampaign(row);
    return {
      ...campaign,
      template_name: (row.template_name as string | null) ?? undefined,
      results: {
        ...NO_RESULTS,
        ...counts.get(campaign.id),
        ...credits.get(campaign.id),
      },
    };
  });
}

/**
 * Lists the audience as the campaign's recipients. D1 binds at most 100 values
 * to a statement, so the whole list goes in as one JSON value.
 */
async function saveRecipients(
  tenantId: string,
  campaignId: string,
  targets: AudienceTarget[],
  now: number,
): Promise<void> {
  const recipients = JSON.stringify(
    targets.map((target) => ({ id: newId(), ...target })),
  );

  await sql`
    INSERT INTO campaign_recipients
      (id, tenant_id, campaign_id, customer_id, phone_number, created_at)
    SELECT value ->> 'id', ${tenantId}, ${campaignId},
      value ->> 'customer_id', value ->> 'phone_number', ${now}
    FROM json_each(${recipients})
    WHERE true
    ON CONFLICT (campaign_id, phone_number) DO NOTHING
  `.execute(db);
}

export const CampaignService = {
  async list(tenantId: string): Promise<CampaignSummary[]> {
    const rows = await db
      .selectFrom("campaigns as c")
      .leftJoin("message_templates as t", (j) =>
        j
          .onRef("t.id", "=", "c.template_id")
          .onRef("t.tenant_id", "=", "c.tenant_id"),
      )
      .selectAll("c")
      .select("t.name as template_name")
      .where("c.tenant_id", "=", tenantId)
      .orderBy("c.created_at", "desc")
      .limit(200)
      .execute();
    return withResults(tenantId, rows);
  },

  async get(tenantId: string, id: string): Promise<CampaignSummary | null> {
    const row = await db
      .selectFrom("campaigns as c")
      .leftJoin("message_templates as t", (j) =>
        j
          .onRef("t.id", "=", "c.template_id")
          .onRef("t.tenant_id", "=", "c.tenant_id"),
      )
      .selectAll("c")
      .select("t.name as template_name")
      .where("c.tenant_id", "=", tenantId)
      .where("c.id", "=", id)
      .executeTakeFirst();
    if (!row) return null;
    const [campaign] = await withResults(tenantId, [row], id);
    return campaign!;
  },

  async create(
    tenantId: string,
    fields: {
      name: string;
      template_id: string;
      audience: Audience;
      params?: ParamBinding[];
      scheduled_at?: number | null;
    },
    userId: string | null,
  ): Promise<Campaign | { error: string; status?: number }> {
    const template = await TemplateService.get(tenantId, fields.template_id);
    if (!template) return { error: "template_not_found", status: 404 };
    if (template.status !== "approved") {
      return { error: "template_not_approved" };
    }
    if (needsOrder(fields.params ?? template.params))
      return { error: "template_needs_order" };
    const account = await ChannelAccountService.getDefaultForTenant(tenantId);
    if (!account) return { error: "no_channel_account" };

    const id = newId();
    const now = Date.now();
    await db
      .insertInto("campaigns")
      .values({
        id,
        tenant_id: tenantId,
        name: fields.name,
        template_id: fields.template_id,
        audience: JSON.stringify(fields.audience),
        params: JSON.stringify(fields.params ?? template.params),
        status: "scheduled",
        scheduled_at: fields.scheduled_at ?? now,
        created_by: userId,
        created_at: now,
        updated_at: now,
      })
      .execute();
    return (await this.get(tenantId, id))!;
  },

  async cancel(tenantId: string, id: string): Promise<boolean> {
    const changed = await db
      .updateTable("campaigns")
      .set({ status: "cancelled", updated_at: Date.now() })
      .where(tenantScope(tenantId))
      .where("id", "=", id)
      .where("status", "=", "scheduled")
      .executeTakeFirst();
    return changed.numUpdatedRows === 1n;
  },
};

/**
 * Sends a due campaign: materializes its audience once, then queues each
 * pending recipient's template send on the outbox inside the consent rules.
 * The sweep calls it for every campaign whose time came.
 */
export async function dispatchCampaign(
  campaignId: string,
  tenantId: string,
  now: number,
): Promise<void> {
  const row = await db
    .selectFrom("campaigns")
    .selectAll()
    .where(tenantScope(tenantId))
    .where("id", "=", campaignId)
    .where("status", "in", ["scheduled", "sending"])
    .executeTakeFirst();
  if (!row) return;
  const campaign = rowToCampaign(row);

  const template = await TemplateService.get(tenantId, campaign.template_id);
  if (template?.status !== "approved") {
    await db
      .updateTable("campaigns")
      .set({
        status: "failed",
        failure_reason: "template_not_approved",
        updated_at: now,
      })
      .where(tenantScope(tenantId))
      .where("id", "=", campaignId)
      .execute();
    return;
  }

  const account = await ChannelAccountService.getDefaultForTenant(tenantId);
  if (!account) {
    await db
      .updateTable("campaigns")
      .set({
        status: "failed",
        failure_reason: "no_channel_account",
        updated_at: now,
      })
      .where(tenantScope(tenantId))
      .where("id", "=", campaignId)
      .execute();
    return;
  }

  if (campaign.status === "scheduled") {
    const targets = await resolveAudience(tenantId, campaign.audience, now);
    await saveRecipients(tenantId, campaignId, targets, now);
    await db
      .updateTable("campaigns")
      .set({ status: "sending", updated_at: now })
      .where(tenantScope(tenantId))
      .where("id", "=", campaignId)
      .execute();
  }

  const marketing = template.category === "marketing";
  const intervalDays = marketing ? await marketingIntervalDays(tenantId) : 0;
  const pending = await db
    .selectFrom("campaign_recipients")
    .selectAll()
    .where(tenantScope(tenantId))
    .where("campaign_id", "=", campaignId)
    .where("status", "=", "pending")
    .orderBy("created_at")
    .limit(DISPATCH_BUDGET)
    .execute();

  for (const r of pending) {
    // A pasted phone may still belong to a customer.
    const customer = await db
      .selectFrom("customers")
      .select("name")
      .where(tenantScope(tenantId))
      .where((eb) =>
        r.customer_id
          ? eb("id", "=", r.customer_id)
          : eb("phone", "=", r.phone_number),
      )
      .executeTakeFirst();

    const messageId = await enqueueTemplate(
      { tenantId, channelAccountId: account.id, phoneNumber: r.phone_number },
      template,
      campaign.params,
      { customer_name: customer?.name ?? null },
      now,
      marketing ? intervalDays : null,
      r.id,
    );
    if (messageId === "opted_out" || messageId === "capped") {
      await db
        .updateTable("campaign_recipients")
        .set({ status: "skipped", skip_reason: messageId })
        .where(tenantScope(tenantId))
        .where("id", "=", r.id)
        .execute();
    }
  }

  const remaining = await db
    .selectFrom("campaign_recipients")
    .select((eb) => eb.fn.countAll().as("n"))
    .where(tenantScope(tenantId))
    .where("campaign_id", "=", campaignId)
    .where("status", "=", "pending")
    .executeTakeFirst();
  if (Number(remaining?.n ?? 0) === 0) {
    await db
      .updateTable("campaigns")
      .set({ status: "sent", sent_at: now, updated_at: now })
      .where(tenantScope(tenantId))
      .where("id", "=", campaignId)
      .execute();
  }
}

/** The per-business marketing cap, in days (default 7). */
export async function marketingIntervalDays(tenantId: string): Promise<number> {
  const row = await db
    .selectFrom("tenant_settings")
    .select("value")
    .where(tenantScope(tenantId))
    .where("key", "=", "marketing_min_interval_days")
    .executeTakeFirst();
  const days = Number(row?.value);
  return Number.isFinite(days) && days >= 1 ? days : 7;
}

/** The campaigns whose send time came, over every open tenant. */
export async function dispatchDueCampaigns(now: number): Promise<void> {
  const due = await db
    .selectFrom("campaigns")
    .select(["id", "tenant_id"])
    .where("status", "in", ["scheduled", "sending"])
    .where((eb) =>
      eb.or([eb("scheduled_at", "<=", now), eb("status", "=", "sending")]),
    )
    .where(inOpenTenants)
    .limit(20)
    .execute();
  for (const c of due) {
    try {
      await dispatchCampaign(c.id, c.tenant_id, now);
    } catch (error) {
      logger.error(
        { error, campaignId: c.id, tenantId: c.tenant_id },
        "Campaign dispatch failed",
      );
    }
  }
}
