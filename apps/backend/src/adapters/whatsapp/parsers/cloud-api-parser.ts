import type {
  AdReferral,
  IncomingAttachment,
  IncomingMessage,
  InboundMessageType,
  QuotedMessageContext,
} from "@vendeya/types";

function mapCloudApiType(cloudApiType: string): InboundMessageType {
  switch (cloudApiType) {
    case "text":
      return "text";
    case "image":
      return "image";
    case "document":
      return "document";
    case "audio":
      return "audio";
    case "video":
      return "video";
    case "location":
      return "location";
    default:
      return "unknown";
  }
}

/**
 * The words that stand for a message in the history. An attachment is named in
 * brackets with its caption, and its file is kept apart.
 */
function bodyOf(webhookMessage: any, type: InboundMessageType): string {
  const captioned = (label: string, caption?: string) =>
    caption?.trim() ? `[${label}] ${caption.trim()}` : `[${label}]`;
  switch (type) {
    case "text":
      return webhookMessage.text?.body || "";
    case "image":
      return captioned("Foto", webhookMessage.image?.caption);
    case "video":
      return captioned("Video", webhookMessage.video?.caption);
    case "audio":
      return "[Nota de voz]";
    case "document": {
      const name = webhookMessage.document?.filename;
      return captioned(
        name ? `Documento: ${name}` : "Documento",
        webhookMessage.document?.caption,
      );
    }
    case "location": {
      const { latitude, longitude, name, address } =
        webhookMessage.location ?? {};
      const place = [name, address].filter(Boolean).join(", ");
      const map = `https://maps.google.com/?q=${latitude},${longitude}`;
      return `[Ubicación${place ? `: ${place}` : ""}] ${map}`;
    }
    default:
      return "";
  }
}

/**
 * The ad behind a click-to-WhatsApp message, or undefined for any other
 * message. Meta hangs a `referral` on the first message of a conversation the
 * customer opened from an ad (source_type "ad"), and on later messages from
 * the same click. Other referrals, such as a post's, are not ads.
 */
function referralOf(webhookMessage: any): AdReferral | undefined {
  const referral = webhookMessage.referral;
  if (referral?.source_type !== "ad" || !referral.source_id) return undefined;
  return {
    sourceId: String(referral.source_id),
    headline:
      typeof referral.headline === "string" && referral.headline
        ? referral.headline
        : null,
    ctwaClid:
      typeof referral.ctwa_clid === "string" && referral.ctwa_clid
        ? referral.ctwa_clid
        : null,
  };
}

/** The file a message carries, or undefined when it carries none. */
function attachmentOf(
  webhookMessage: any,
  type: InboundMessageType,
): IncomingAttachment | undefined {
  if (
    type !== "image" &&
    type !== "audio" &&
    type !== "video" &&
    type !== "document"
  ) {
    return undefined;
  }
  const media = webhookMessage[type];
  if (!media?.id) return undefined;

  // Meta writes a voice note as "audio/ogg; codecs=opus".
  const contentType = String(media.mime_type ?? "")
    .split(";")[0]!
    .trim()
    .toLowerCase();
  return {
    kind: type,
    providerMediaId: String(media.id),
    contentType: contentType || null,
    fileName: typeof media.filename === "string" ? media.filename : null,
  };
}

export function parseIncomingMessage(webhookMessage: any): IncomingMessage {
  let quotedContext: QuotedMessageContext | undefined;

  if (webhookMessage.context?.id) {
    quotedContext = {
      id: webhookMessage.context.id,
      body: "",
      type: "text",
      timestamp: 0,
    };
  }

  const type = mapCloudApiType(webhookMessage.type);
  return {
    id: webhookMessage.id,
    from: webhookMessage.from,
    body: bodyOf(webhookMessage, type),
    type,
    timestamp:
      (webhookMessage.timestamp || Math.floor(Date.now() / 1000)) * 1000,
    quotedContext,
    attachment: attachmentOf(webhookMessage, type),
    referral: referralOf(webhookMessage),
  };
}

function parseOwnerMessage(echo: any): OwnerMessage {
  return {
    id: String(echo?.id ?? ""),
    to: String(echo?.to ?? ""),
    body: bodyOf(echo, mapCloudApiType(echo?.type)),
  };
}

/** A message the owner sent from the WhatsApp Business app on their phone. */
export type OwnerMessage = { id: string; to: string; body: string };

/** Which of our numbers the message arrived on, and under which WABA. */
export type InboundRouting = {
  /** Meta's `metadata.phone_number_id`, the account key we route on. */
  phoneNumberId: string | null;
  /** Human-readable number. Routing does not use it. */
  displayPhoneNumber: string | null;
  /** `entry[].id` is the WhatsApp Business Account id. */
  wabaId: string | null;
};

/** One `entry[].changes[]` element: the number it arrived on, and its messages. */
export type ParsedChange = {
  routing: InboundRouting;
  /** Empty for a change that carried no messages, such as a status callback. */
  messages: IncomingMessage[];
  ownerMessages: OwnerMessage[];
};

/**
 * Flattens a Cloud API webhook body into its changes. The entries, the changes
 * and the messages are each arrays, because one POST can batch several WhatsApp
 * Business Accounts and numbers. Reading only the first message would drop the
 * rest while still answering 200, and Meta would not redeliver them.
 */
export function parseWebhookBody(body: any): ParsedChange[] {
  const entries: any[] = Array.isArray(body?.entry) ? body.entry : [];

  return entries.flatMap((entry) => {
    const changes: any[] = Array.isArray(entry?.changes) ? entry.changes : [];

    return changes.map((change): ParsedChange => {
      const value = change?.value;
      const messages: any[] = Array.isArray(value?.messages)
        ? value.messages
        : [];
      const echoes: any[] =
        change?.field === "smb_message_echoes" &&
        Array.isArray(value?.message_echoes)
          ? value.message_echoes
          : [];

      return {
        // Routing is returned even for a change with no messages, so callers
        // can log deliveries from numbers we do not know about.
        routing: {
          phoneNumberId: value?.metadata?.phone_number_id ?? null,
          displayPhoneNumber: value?.metadata?.display_phone_number ?? null,
          wabaId: entry?.id ?? null,
        },
        messages: messages.map(parseIncomingMessage),
        ownerMessages: echoes.map(parseOwnerMessage),
      };
    });
  });
}
