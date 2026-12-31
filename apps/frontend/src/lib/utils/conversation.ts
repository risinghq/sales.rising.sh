import type {
  Conversation,
  ConversationListItem,
  ConversationMessage,
} from "@vendeya/types";
import { formatDate, limaDateString } from "./formatters.ts";

const DAY_MS = 86_400_000;

/**
 * One contact writing to two of the business's numbers is two conversations,
 * so the phone number alone does not name one.
 */
export const conversationKey = (conversation: Conversation) =>
  `${conversation.channel_account_id}:${conversation.phone_number}`;

/** The address of a customer's file. A tag that loads it can send no header. */
export function attachmentPath(message: ConversationMessage, id: string) {
  const query = new URLSearchParams({
    channel: message.channel_account_id,
    business: message.tenant_id,
  });
  return `/api/conversations/${message.phone_number}/attachments/${id}?${query}`;
}

/** An attachment's message opens with its kind: "[Foto] ¿la tienen en rojo?". */
const KIND_LABEL =
  /^\[(Foto|Video|Nota de voz(?: sin palabras)?|Documento(?:: [^\]]*)?)\]\s*/;

/** The caption or the transcript that follows the kind. */
export const attachmentWords = (content: string) =>
  content.replace(KIND_LABEL, "");

export const channelQueryOf = (conversation: Conversation) =>
  `?${new URLSearchParams({ channel: conversation.channel_account_id })}`;

/** The assistant stopped and nobody has taken the conversation yet. */
export const waitsForPerson = (conversation: Conversation) =>
  conversation.status === "human_takeover" &&
  (!conversation.assigned_agent ||
    Boolean(conversation.assignment_notified_at));

function previewText(content: string): string {
  const kind = KIND_LABEL.exec(content)?.[1];
  if (!kind) return content;
  const words = attachmentWords(content);
  return words ? `${kind}: ${words}` : kind;
}

/** The newest message on one line of the inbox. */
export function previewOf(conversation: Partial<ConversationListItem>): string {
  if (!conversation.last_message_type) return "";

  const text =
    conversation.last_message_type === "image"
      ? "Imagen"
      : previewText(conversation.last_message ?? "");
  return conversation.last_message_direction === "outbound"
    ? `Tú: ${text}`
    : text;
}

export type MessageDay = {
  day: string;
  label: string;
  messages: ConversationMessage[];
};

/** Groups messages, oldest first, by their day in Lima. */
export function messageDays(
  messages: readonly ConversationMessage[],
  now = Date.now(),
): MessageDay[] {
  const days: MessageDay[] = [];

  for (const message of messages) {
    const day = limaDateString(message.created_at);
    if (days.at(-1)?.day !== day)
      days.push({
        day,
        label: dayLabel(message.created_at, now),
        messages: [],
      });
    days.at(-1)!.messages.push(message);
  }

  return days;
}

function dayLabel(timestamp: number, now: number): string {
  const day = limaDateString(timestamp);
  if (day === limaDateString(now)) return "Hoy";
  if (day === limaDateString(now - DAY_MS)) return "Ayer";
  return formatDate(timestamp);
}
