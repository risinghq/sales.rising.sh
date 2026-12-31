import { vi } from "vitest";
import { TEST_BINDINGS } from "../bindings.ts";
import { ChannelAccountService } from "../../src/domains/channels/accounts.ts";
import type { TenantFixture } from "./tenancy.ts";

export type GraphSend = {
  /** `instagram` for a send to INSTAGRAM_GRAPH_BASE_URL. */
  host: "whatsapp" | "instagram";
  /** The first path segment after the version: a number, account or comment id. */
  phoneNumberId: string;
  /** The path after the version, as `<id>/messages` or `<comment>/replies`. */
  path: string;
  token: string | null;
  payload: Record<string, unknown>;
};

type Reply = (send: GraphSend) => Response | Promise<Response>;

const accepted: Reply = (send) =>
  send.host === "instagram"
    ? Response.json({ message_id: `igmid.${crypto.randomUUID()}` })
    : Response.json({ messages: [{ id: `wamid.${crypto.randomUUID()}` }] });

const HOSTS: Record<string, GraphSend["host"]> = {
  [TEST_BINDINGS.GRAPH_API_BASE_URL]: "whatsapp",
  [TEST_BINDINGS.INSTAGRAM_GRAPH_BASE_URL]: "instagram",
};

/** The two reads that fetch a file: its id gives a link, the link the bytes. */
function mediaReply(
  url: URL,
  media: ReadonlyMap<string, Uint8Array<ArrayBuffer>>,
): Response {
  const mediaId = url.pathname.split("/").at(-1) ?? "";
  const bytes = media.get(mediaId);
  if (!bytes) return new Response(null, { status: 404 });
  if (url.pathname.startsWith("/files/")) return new Response(bytes);
  return Response.json({
    url: `${url.origin}/files/${mediaId}`,
    file_size: bytes.length,
  });
}

/**
 * Stands in for Meta's Graph API, on the WhatsApp and the Instagram hosts.
 * Every `fetch` to either is recorded and answered with `reply`, which accepts
 * the message by default. Any other URL fails the test, so nothing reaches the
 * network.
 *
 * The test, the backend's routes and its Durable Objects share one isolate
 * under the Workers pool, so the spy sees every send.
 */
export function fakeGraph() {
  const sends: GraphSend[] = [];
  const media = new Map<string, Uint8Array<ArrayBuffer>>();
  let reply: Reply = accepted;

  const spy = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const request = new Request(input, init);
      const url = new URL(request.url);
      const host = HOSTS[url.origin];
      if (!host) throw new Error(`Unexpected fetch to ${request.url}`);
      if (request.method === "GET") return mediaReply(url, media);

      const [, , ...rest] = url.pathname.split("/");
      const send: GraphSend = {
        host,
        phoneNumberId: rest[0] ?? "",
        path: rest.join("/"),
        token:
          request.headers.get("authorization")?.replace(/^Bearer /, "") ?? null,
        payload: (await request.json()) as Record<string, unknown>,
      };
      sends.push(send);
      return reply(send);
    });

  return {
    sends,
    /** Answers every later send with `next`. */
    respondWith(next: Reply) {
      reply = next;
    },
    /** Meta holds this file of a customer. It answers 404 for any other id. */
    holdsMedia(mediaId: string, bytes: Uint8Array<ArrayBuffer>) {
      media.set(mediaId, bytes);
    },
    /** Messages to a customer, leaving out read receipts and typing. */
    replies(): GraphSend[] {
      return sends.filter(
        (send) =>
          send.payload.status !== "read" && !("sender_action" in send.payload),
      );
    },
    /**
     * The message ids marked read. A turn marks its group's newest message, so
     * each entry is one turn.
     */
    readReceipts(): string[] {
      return sends
        .filter((send) => send.payload.status === "read")
        .map((send) => send.payload.message_id as string);
    },
    /** The text bodies sent to `to`, in order. */

    textsTo(to: string): string[] {
      return sends
        .filter(
          (send) => send.payload.to === to && send.payload.type === "text",
        )
        .map((send) => (send.payload.text as { body: string }).body);
    },
    restore() {
      spy.mockRestore();
    },
  };
}

/** Meta refusing a send outright, as for a number outside the 24 h window. */
export const permanentFailure: Reply = () =>
  Response.json(
    { error: { code: 131047, message: "Re-engagement message" } },
    { status: 400 },
  );

/** Gives the fixture's number an access token, so a send can reach Meta. */
export async function withAccessToken(
  tenant: TenantFixture,
  token = `token-${tenant.tenantId}`,
): Promise<string> {
  const account = await ChannelAccountService.getById(tenant.channelAccountId);
  if (!account) throw new Error("fixture channel account is missing");
  await ChannelAccountService.update(account, { accessToken: token });
  return token;
}
