/** The types `messages.type` can hold. */
export type StoredMessageType = "text" | "image" | "template";

/** What a channel can deliver. Only the stored types are kept in `messages`. */
export type InboundMessageType =
  StoredMessageType | "document" | "audio" | "video" | "location" | "unknown";

export type QuotedMessageContext = {
  id: string;
  body: string;
  type: InboundMessageType;
  timestamp: number;
};

/** The ad a click-to-WhatsApp message came from, as Meta's `referral` gives it. */
export type AdReferral = {
  /** Meta's ad id, `referral.source_id`. */
  sourceId: string;
  headline: string | null;
  ctwaClid: string | null;
};

/** What a message can carry as a file. */
export type AttachmentKind = "image" | "audio" | "video" | "document";

/** A file on a stored message, as the dashboard reads it. */
export type MessageAttachment = {
  id: string;
  kind: AttachmentKind;
  file_name: string | null;
  /** Null until the file is copied from Meta. */
  byte_size: number | null;
};

/** The file on an incoming message, by the id Meta serves it under. */
export type IncomingAttachment = {
  kind: AttachmentKind;
  providerMediaId: string;
  contentType: string | null;
  fileName: string | null;
};

export type IncomingMessage = {
  id: string;
  from: string;
  body: string;
  type: InboundMessageType;
  timestamp: number;
  quotedContext?: QuotedMessageContext;
  attachment?: IncomingAttachment;
  /** Set when the message arrived from a click-to-WhatsApp ad. */
  referral?: AdReferral;
};
