import type {
  Conversation,
  ConversationListItem,
  ConversationStatus,
} from "@vendeya/types";
import { sql } from "kysely";
import { WhatsAppService } from "../../adapters/whatsapp/index.ts";
import { refOf } from "../../conversation/store.ts";
import { attachmentsByMessage } from "../attachments/index.ts";
import { db, tenantScope } from "../../db/index.ts";
import {
  assignedAgentScope,
  type AuthScope,
  writeTenantId,
} from "../../platform/auth/scope.ts";

/**
 * The conversations `scope` may see, each with the name of the business's
 * customer who has its phone number. A sales agent reaches a conversation
 * assigned to them or to nobody, never one assigned to another agent. Nothing
 * assigns conversations yet, so an agent who follows an escalation alert must
 * still reach the unassigned conversation.
 */
function visibleConversations(scope: AuthScope) {
  const agent = assignedAgentScope(scope);
  return db
    .selectFrom("conversations as cv")
    .selectAll("cv")
    .select((eb) =>
      eb
        .selectFrom("customers as c")
        .select("c.name")
        .whereRef("c.tenant_id", "=", "cv.tenant_id")
        .whereRef("c.phone", "=", "cv.phone_number")
        .limit(1)
        .as("customer_name"),
    )
    .where(tenantScope(writeTenantId(scope), "cv.tenant_id"))
    .$if(Boolean(agent), (q) =>
      q.where((eb) =>
        eb.or([
          eb("cv.assigned_agent", "=", agent!),
          eb("cv.assigned_agent", "is", null),
        ]),
      ),
    );
}

/**
 * The assistant stopped and no person has the conversation yet: nobody is
 * assigned, or the assigned agent has not accepted. The dashboard's
 * `waitsForPerson` is the same rule for a conversation it already holds.
 */
function waitingConversations(scope: AuthScope) {
  return visibleConversations(scope)
    .where("cv.is_simulation", "=", 0)
    .where("cv.status", "=", "human_takeover")
    .where((eb) =>
      eb.or([
        eb("cv.assigned_agent", "is", null),
        eb("cv.assignment_notified_at", ">", 0),
      ]),
    );
}

/** How many conversations wait for a person, past the list's limit too. */
export async function countWaiting(scope: AuthScope): Promise<number> {
  const { total } = await waitingConversations(scope)
    .clearSelect()
    .select((eb) => eb.fn.countAll<number>().as("total"))
    .executeTakeFirstOrThrow();
  return total;
}

/** How much of the newest message the inbox gets: one line needs no more. */
const PREVIEW_LENGTH = 160;

/** Every tenant role may list conversations; `visibleConversations` says which. */
export async function listConversations(
  scope: AuthScope,
  filter: { status?: ConversationStatus; isWaiting?: boolean } = {},
): Promise<ConversationListItem[]> {
  const { status, isWaiting } = filter;
  const listed = isWaiting
    ? waitingConversations(scope)
    : visibleConversations(scope);

  return (await listed
    .leftJoin("messages as m", (join) =>
      join
        .onRef("m.tenant_id", "=", "cv.tenant_id")
        .on((eb) =>
          eb(
            "m.id",
            "=",
            eb
              .selectFrom("messages as newest")
              .select("newest.id")
              .whereRef("newest.tenant_id", "=", "cv.tenant_id")
              .whereRef(
                "newest.channel_account_id",
                "=",
                "cv.channel_account_id",
              )
              .whereRef("newest.phone_number", "=", "cv.phone_number")
              .orderBy("newest.created_at", "desc")
              .limit(1),
          ),
        ),
    )
    .select([
      sql<string | null>`substr(m.content, 1, ${PREVIEW_LENGTH})`.as(
        "last_message",
      ),
      "m.type as last_message_type",
      "m.direction as last_message_direction",
    ])
    .where("cv.is_simulation", "=", 0)
    .$if(Boolean(status), (q) => q.where("cv.status", "=", status!))
    .orderBy("cv.last_activity_at", "desc")
    .limit(100)
    .execute()) as ConversationListItem[];
}

/**
 * A `:phone` can match two conversations of one tenant, one per WhatsApp
 * number. Picking the latest would splice two threads, so `ambiguous` makes the
 * caller name the channel account.
 */
export type ConversationLookup =
  | { status: "found"; conversation: Conversation }
  | { status: "not_found" }
  | { status: "ambiguous"; candidates: Conversation[] };

/**
 * Resolve a conversation the caller is allowed to see. One in another tenant,
 * or assigned to another agent, is reported as not found, so every route that
 * resolves `:phone` applies the rule.
 */
export async function lookupConversation(
  scope: AuthScope,
  phoneNumber: string,
  channelAccountId: string | null,
): Promise<ConversationLookup> {
  const matches = (await visibleConversations(scope)
    .where("cv.phone_number", "=", phoneNumber)
    .$if(Boolean(channelAccountId), (q) =>
      q.where("cv.channel_account_id", "=", channelAccountId!),
    )
    .orderBy("cv.last_activity_at", "desc")
    .execute()) as Conversation[];

  if (matches.length === 0) return { status: "not_found" };
  if (matches.length > 1) return { status: "ambiguous", candidates: matches };
  return { status: "found", conversation: matches[0]! };
}

export async function getConversationDetail(conv: Conversation) {
  const ref = refOf(conv);
  const messages = (
    await WhatsAppService.getMessageHistory(ref, 100)
  ).reverse();
  const attachments = await attachmentsByMessage(
    ref,
    messages[0]?.created_at ?? 0,
  );

  return {
    conversation: conv,
    messages: messages.map((message) => ({
      ...message,
      attachment: attachments.get(message.id),
    })),
  };
}
