import { env } from "cloudflare:workers";
import {
  type AssistantPause,
  type AssistantUsage,
  MONTHLY_REPLIES,
  MONTHLY_TRIALS,
  type Plan,
} from "@vendeya/types";
import { type Compilable, sql } from "kysely";
import { db, withoutTenantScope } from "../db/index.ts";

/** Answers for customers, and answers in the simulator. */
export type AnswerKind = "replies" | "trials";

/** The UTC day, which is when Cloudflare renews its free allowance. */
export const today = () => new Date().toISOString().slice(0, 10);

function nextMonth(day: string): string {
  const [year, month] = day.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
}

/** Adds to what a business used today. */
function addUsage(
  tenantId: string,
  column: AnswerKind | "neurons",
  amount: number,
): Compilable {
  return db
    .insertInto("ai_usage")
    .values({ tenant_id: tenantId, day: today(), [column]: amount })
    .onConflict((oc) =>
      oc.columns(["tenant_id", "day"]).doUpdateSet({
        [column]: sql`${sql.ref(`ai_usage.${column}`)} + ${amount}`,
      }),
    );
}

export const countAnswer = (tenantId: string, kind: AnswerKind) =>
  addUsage(tenantId, kind, 1);

export const countNeurons = (tenantId: string, neurons: number) =>
  addUsage(tenantId, "neurons", neurons);

async function answersThisMonth(
  tenantId: string,
): Promise<Record<AnswerKind, number>> {
  const firstDay = `${today().slice(0, 7)}-01`;
  const row = await db
    .selectFrom("ai_usage")
    .select([
      sql<number>`coalesce(sum(replies), 0)`.as("replies"),
      sql<number>`coalesce(sum(trials), 0)`.as("trials"),
    ])
    .where("tenant_id", "=", tenantId)
    .where("day", ">=", firstDay)
    .executeTakeFirstOrThrow();
  return row;
}

async function planOf(tenantId: string): Promise<Plan> {
  const row = await withoutTenantScope("tenants are keyed by id")
    .selectFrom("tenants")
    .select("plan")
    .where("id", "=", tenantId)
    .executeTakeFirstOrThrow();
  return row.plan;
}

/** The businesses and the public demo share one daily allowance. */
export async function modelAllowanceIsSpent(): Promise<boolean> {
  const usedIn = (table: "ai_usage" | "demo_usage") =>
    withoutTenantScope(
      "the platform's model allowance is shared by every business",
    )
      .selectFrom(table)
      .select(sql<number>`coalesce(sum(neurons), 0)`.as("neurons"))
      .where("day", "=", today())
      .executeTakeFirstOrThrow();

  const [businesses, demo] = await Promise.all([
    usedIn("ai_usage"),
    usedIn("demo_usage"),
  ]);
  return businesses.neurons + demo.neurons >= Number(env.AI_DAILY_NEURONS);
}

/** Why the assistant may not give this kind of answer now, or null. */
export async function assistantPause(
  tenantId: string,
  kind: AnswerKind,
): Promise<AssistantPause | null> {
  const [plan, used, spent] = await Promise.all([
    planOf(tenantId),
    answersThisMonth(tenantId),
    modelAllowanceIsSpent(),
  ]);

  const limit = kind === "replies" ? MONTHLY_REPLIES[plan] : MONTHLY_TRIALS;
  if (used[kind] >= limit) return "ai_replies_used_up";
  return spent ? "ai_paused_today" : null;
}

export async function assistantUsage(
  tenantId: string,
): Promise<AssistantUsage> {
  const [plan, used, pause] = await Promise.all([
    planOf(tenantId),
    answersThisMonth(tenantId),
    assistantPause(tenantId, "replies"),
  ]);

  return {
    plan,
    replies: { used: used.replies, limit: MONTHLY_REPLIES[plan] },
    trials: { used: used.trials, limit: MONTHLY_TRIALS },
    renews_on: nextMonth(today()),
    pause,
  };
}
