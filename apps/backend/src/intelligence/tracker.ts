import { newId } from "@vendeya/utils";
import { sql } from "kysely";
import type { ConversationRef } from "@vendeya/types";
import { createLogger } from "../lib/logger.ts";
import { db, tenantScope } from "../db/index.ts";

const logger = createLogger("llm-tracker");

export type LLMCallData = {
  ref: ConversationRef;
  operation: string;
  model: string;
  prompt: string;
  userMessage: string;
  response?: string;
  status: "success" | "error";
  errorType?: string;
  errorMessage?: string;
  latencyMs: number;
  tokensPrompt?: number;
  tokensCompletion?: number;
  tokensTotal?: number;
  contextMetadata?: Record<string, any>;
};

/** Never throws: a lost cost row must not fail the turn that made the call. */
export async function trackLLMCall(data: LLMCallData): Promise<void> {
  try {
    await _trackLLMCallAsync(data);
  } catch (err) {
    logger.error(
      { err, operation: data.operation },
      "Failed to track LLM call",
    );
  }
}

async function _trackLLMCallAsync(data: LLMCallData): Promise<void> {
  const contextJson = data.contextMetadata
    ? JSON.stringify(data.contextMetadata)
    : null;

  await db
    .insertInto("llm_calls")
    .values({
      id: newId(),
      tenant_id: data.ref.tenantId,
      channel_account_id: data.ref.channelAccountId,
      phone_number: data.ref.phoneNumber,
      operation: data.operation,
      model: data.model,
      prompt: data.prompt,
      user_message: data.userMessage,
      response: data.response || null,
      status: data.status,
      error_type: data.errorType || null,
      error_message: data.errorMessage || null,
      latency_ms: data.latencyMs,
      tokens_prompt: data.tokensPrompt || null,
      tokens_completion: data.tokensCompletion || null,
      tokens_total: data.tokensTotal || null,
      context_metadata: contextJson,
    })
    .execute();
}

/**
 * One page of the business's model calls, newest first, each with its
 * customer's name, and how many calls there are in all.
 */
export async function listLLMCalls(
  tenantId: string,
  page: { status?: "success" | "error"; limit: number; offset: number },
) {
  const matching = db
    .selectFrom("llm_calls as l")
    .where(tenantScope(tenantId, "l.tenant_id"))
    .$if(page.status !== undefined, (q) =>
      q.where("l.status", "=", page.status!),
    );

  const { total } = await matching
    .select((eb) => eb.fn.countAll<number>().as("total"))
    .executeTakeFirstOrThrow();

  const calls = await matching
    .innerJoin("channel_accounts as a", (join) =>
      join
        .onRef("a.id", "=", "l.channel_account_id")
        .onRef("a.tenant_id", "=", "l.tenant_id"),
    )
    .selectAll("l")
    .select(sql<0 | 1>`a.channel_type = 'simulator'`.as("is_simulation"))
    .select((eb) =>
      eb
        .selectFrom("customers as c")
        .select("c.name")
        .whereRef("c.tenant_id", "=", "l.tenant_id")
        .whereRef("c.phone", "=", "l.phone_number")
        .limit(1)
        .as("customer_name"),
    )
    .orderBy("l.created_at", "desc")
    .orderBy("l.id", "desc")
    .limit(page.limit)
    .offset(page.offset)
    .execute();

  return { calls, total };
}
