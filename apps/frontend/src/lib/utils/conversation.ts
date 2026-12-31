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

export const channelQueryOf = (conversation: Conversation) =>
  `?${new URLSearchParams({ channel: conversation.channel_account_id })}`;

/** The assistant stopped and nobody has taken the conversation yet. */
export const waitsForPerson = (conversation: Conversation) =>
  conversation.status === "human_takeover" &&
  (!conversation.assigned_agent ||
    Boolean(conversation.assignment_notified_at));

/** The newest message on one line of the inbox. */
export function previewOf(conversation: Partial<ConversationListItem>): string {
  if (!conversation.last_message_type) return "";

  const text =
    conversation.last_message_type === "image"
      ? "Imagen"
      : (conversation.last_message ?? "");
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
