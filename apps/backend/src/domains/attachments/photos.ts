import { encodeBase64 } from "@oslojs/encoding";
import type { ConversationRef } from "@vendeya/types";
import { privateFileStorage } from "../../adapters/storage/private-files.ts";
import { ensureStored, recentAttachments } from "./index.ts";

/** Each photo is paid for on every model call of the turn. */
const MAX_PHOTOS = 3;

/** WhatsApp allows 5 MB for a photo. */
const MAX_BYTES = 5 * 1024 * 1024;

/** What both WhatsApp sends as a photo and the model reads. */
const READABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** The newest photos since `since` as data URLs, by the id of their message. */
export async function photosForModel(
  ref: ConversationRef,
  since: number,
): Promise<Map<string, string>> {
  const photos = await recentAttachments(ref, "image", since, MAX_PHOTOS);
  const readable = photos.filter((photo) =>
    READABLE_TYPES.has(photo.content_type ?? ""),
  );

  const loaded = await Promise.all(
    readable.map(async (photo): Promise<[string, string] | null> => {
      const stored = await ensureStored(ref, photo);
      if (!stored || stored.byte_size > MAX_BYTES) return null;
      const bytes = await privateFileStorage.bytes(stored.storage_key);
      if (!bytes) return null;
      return [
        photo.message_id,
        `data:${photo.content_type};base64,${encodeBase64(bytes)}`,
      ];
    }),
  );
  return new Map(loaded.filter((entry) => entry !== null));
}
