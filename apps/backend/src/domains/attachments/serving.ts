/**
 * How a customer's file goes out to the dashboard. Its declared type comes from
 * outside, so only a type on this list is shown in the page; the browser saves
 * any other. An SVG can carry script, so it is not on the list.
 */

import { privateFileStorage } from "../../adapters/storage/private-files.ts";
import type { StoredAttachment } from "./index.ts";

const SHOWN_IN_PAGE = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/aac",
  "audio/amr",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "video/3gpp",
  "video/mp4",
]);

type Range = { offset: number; length: number };

/**
 * The part a `Range` header asks for, "invalid" when it starts past the end, or
 * null for the whole file. Safari plays no audio or video without ranges.
 */
function rangeOf(header: string | undefined, size: number) {
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(header ?? "") ?? [];
  if (!first && !last) return null;

  const offset = first ? Number(first) : Math.max(size - Number(last), 0);
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  if (offset > end) return "invalid" as const;
  return { offset, length: end - offset + 1 } satisfies Range;
}

export async function attachmentResponse(
  attachment: StoredAttachment,
  rangeHeader: string | undefined,
): Promise<Response | null> {
  const size = attachment.byte_size;
  const range = rangeOf(rangeHeader, size);
  if (range === "invalid") {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` },
    });
  }

  const body = await privateFileStorage.read(
    attachment.storage_key,
    range ?? undefined,
  );
  if (!body) return null;

  const type = attachment.content_type ?? "";
  const shown = SHOWN_IN_PAGE.has(type);
  const name = encodeURIComponent(attachment.file_name ?? attachment.id);
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "Content-Disposition": shown
      ? "inline"
      : `attachment; filename*=UTF-8''${name}`,
    "Content-Length": String(range?.length ?? size),
    "Content-Type": shown ? type : "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  if (range) {
    const last = range.offset + range.length - 1;
    headers.set("Content-Range", `bytes ${range.offset}-${last}/${size}`);
  }
  return new Response(body, { status: range ? 206 : 200, headers });
}
