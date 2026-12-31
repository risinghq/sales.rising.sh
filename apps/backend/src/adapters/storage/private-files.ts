/**
 * Storage for files that are never served publicly: signed contracts, call
 * recordings and what customers attach. Their keys come from
 * `privateStorageKey`, which `/media` refuses, so the bytes are reachable only
 * through routes that check tenant scope first.
 */

import { env } from "cloudflare:workers";

export const privateFileStorage = {
  async write(storageKey: string, data: Uint8Array): Promise<void> {
    await env.FILES.put(storageKey, data);
  },

  /** R2 takes a stream only when it knows the length. Fails on any other. */
  async writeStream(
    storageKey: string,
    body: ReadableStream<Uint8Array>,
    byteSize: number,
  ): Promise<void> {
    await env.FILES.put(
      storageKey,
      body.pipeThrough(new FixedLengthStream(byteSize)),
    );
  },

  /** The object body for streaming a response, or null when it is missing. */
  async read(
    storageKey: string,
    range?: { offset: number; length: number },
  ): Promise<ReadableStream | null> {
    return (await env.FILES.get(storageKey, { range }))?.body ?? null;
  },

  async bytes(storageKey: string): Promise<Uint8Array<ArrayBuffer> | null> {
    const object = await env.FILES.get(storageKey);
    return object && new Uint8Array(await object.arrayBuffer());
  },

  async delete(storageKey: string): Promise<void> {
    await env.FILES.delete(storageKey);
  },
};
