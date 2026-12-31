/**
 * The files customers send. The webhook records each one with its message and
 * copies it from Meta to the FILES bucket after answering. A copy that fails is
 * tried again when a turn needs the file or a person opens it, until Meta
 * forgets the file after 7 days.
 */

import type {
  ConversationRef,
  IncomingAttachment,
  MessageAttachment,
} from "@vendeya/types";
import { newId } from "@vendeya/utils";
import { privateFileStorage } from "../../adapters/storage/private-files.ts";
import { openMedia } from "../../adapters/whatsapp/media.ts";
import { db } from "../../db/index.ts";
import type { MessageAttachmentsTable } from "../../db/schema.ts";
import { createLogger } from "../../lib/logger.ts";
import { privateStorageKey } from "../../lib/storage-paths.ts";
import { ChannelAccountService } from "../channels/accounts.ts";

const logger = createLogger("attachments");

type AttachmentRow = Omit<MessageAttachmentsTable, "created_at">;
export type StoredAttachment = AttachmentRow & {
  storage_key: string;
  byte_size: number;
};

/** An attachment with the words of its message. */
export type RecentAttachment = AttachmentRow & { content: string | null };

/** The attachments of one conversation, each joined to its message as `m`. */
function ofConversation(ref: ConversationRef) {
  return db
    .selectFrom("message_attachments as a")
    .innerJoin("messages as m", (join) =>
      join
        .onRef("m.id", "=", "a.message_id")
        .onRef("m.tenant_id", "=", "a.tenant_id"),
    )
    .where("a.tenant_id", "=", ref.tenantId)
    .where("m.tenant_id", "=", ref.tenantId)
    .where("m.channel_account_id", "=", ref.channelAccountId)
    .where("m.phone_number", "=", ref.phoneNumber);
}

/** For the batch that writes the message. */
export function attachmentStatement(
  tenantId: string,
  messageId: string,
  attachment: IncomingAttachment,
) {
  return db.insertInto("message_attachments").values({
    id: newId(),
    tenant_id: tenantId,
    message_id: messageId,
    kind: attachment.kind,
    provider_media_id: attachment.providerMediaId,
    file_name: attachment.fileName,
    content_type: attachment.contentType,
    byte_size: null,
    storage_key: null,
  });
}

export async function findAttachment(
  ref: ConversationRef,
  id: string,
): Promise<AttachmentRow | undefined> {
  return await ofConversation(ref)
    .selectAll("a")
    .where("a.id", "=", id)
    .executeTakeFirst();
}

/** Every attachment since `since`, by the id of its message. */
export async function attachmentsByMessage(
  ref: ConversationRef,
  since: number,
): Promise<Map<string, MessageAttachment>> {
  const rows = await ofConversation(ref)
    .select(["a.message_id", "a.id", "a.kind", "a.file_name", "a.byte_size"])
    .where("m.created_at", ">=", since)
    .execute();
  return new Map(
    rows.map(({ message_id, ...attachment }) => [message_id, attachment]),
  );
}

/** The newest attachments of one kind since `since`, newest first. */
export async function recentAttachments(
  ref: ConversationRef,
  kind: AttachmentRow["kind"],
  since: number,
  limit: number,
): Promise<RecentAttachment[]> {
  return await ofConversation(ref)
    .selectAll("a")
    .select("m.content")
    .where("a.kind", "=", kind)
    .where("m.created_at", ">=", since)
    .orderBy("m.created_at", "desc")
    .orderBy("m.id", "desc")
    .limit(limit)
    .execute();
}

/**
 * The attachment with its file in the bucket, copied from Meta if it is not
 * there yet. Null when Meta does not hand the file over. Two copies at once
 * write the same bytes under the same key.
 */
export async function ensureStored(
  ref: ConversationRef,
  attachment: AttachmentRow,
): Promise<StoredAttachment | null> {
  if (attachment.storage_key && attachment.byte_size) {
    return attachment as StoredAttachment;
  }

  try {
    const account = await ChannelAccountService.getById(ref.channelAccountId);
    if (!account) return null;
    const file = await openMedia(account, attachment.provider_media_id);
    const stored = {
      storage_key: privateStorageKey(
        ref.tenantId,
        "attachments",
        attachment.id,
      ),
      byte_size: file.byteSize,
    };
    await privateFileStorage.writeStream(
      stored.storage_key,
      file.body,
      file.byteSize,
    );

    await db
      .updateTable("message_attachments")
      .set(stored)
      .where("tenant_id", "=", ref.tenantId)
      .where("id", "=", attachment.id)
      .execute();
    return { ...attachment, ...stored };
  } catch (error) {
    logger.warn(
      { error, tenantId: ref.tenantId, attachmentId: attachment.id },
      "Could not copy an attachment from Meta",
    );
    return null;
  }
}

/** Copies the file of a message that just arrived. */
export async function storeAttachmentOf(
  ref: ConversationRef,
  messageId: string,
): Promise<void> {
  const attachment = await ofConversation(ref)
    .selectAll("a")
    .where("a.message_id", "=", messageId)
    .executeTakeFirst();
  if (attachment) await ensureStored(ref, attachment);
}
