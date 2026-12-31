import type { ChannelAccount } from "@vendeya/types";
import { graphUrl } from "../../config/graph.ts";
import { TIMEOUTS } from "../../config/timeouts.ts";
import { sendingToken } from "./cloud-api.ts";

/** WhatsApp's own ceiling, which it allows only for a document. */
const MAX_BYTES = 100 * 1024 * 1024;

export type MediaFile = { body: ReadableStream<Uint8Array>; byteSize: number };

/**
 * Opens a file a customer sent. Meta first trades the id for a link that lasts
 * five minutes, and the link needs the token too.
 *
 * @throws when Meta refuses either request or the file is larger than it allows
 */
export async function openMedia(
  account: ChannelAccount,
  mediaId: string,
): Promise<MediaFile> {
  const token = await sendingToken(account);
  if ("refusal" in token) throw new Error(token.refusal);
  const request = {
    headers: { Authorization: `Bearer ${token.token}` },
    signal: AbortSignal.timeout(TIMEOUTS.WHATSAPP_MEDIA),
  };

  const lookup = await fetch(graphUrl(encodeURIComponent(mediaId)), request);
  if (!lookup.ok) throw new Error(`Media lookup answered ${lookup.status}`);
  const { url, file_size: byteSize } = (await lookup.json()) as {
    url: string;
    file_size: number;
  };
  if (!(byteSize > 0 && byteSize <= MAX_BYTES)) {
    throw new Error(`Media of ${byteSize} bytes is not accepted`);
  }

  const file = await fetch(url, request);
  if (!file.ok || !file.body) {
    throw new Error(`Media download answered ${file.status}`);
  }
  return { body: file.body, byteSize };
}
