/// <reference types="bun" />

import { describe, it, expect, afterEach } from "bun:test";
import {
  releaseConversation,
  sendMessage,
  takeOverConversation,
  type ConversationActionContext,
} from "./conversation-actions.ts";

const realFetch = globalThis.fetch;

describe("a conversation action on the dashboard", () => {
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  function page(respond: () => Response) {
    const requests: Array<{ url: string; body?: unknown }> = [];
    const errors: string[] = [];
    let refreshes = 0;

    globalThis.fetch = (async (url: string, init: RequestInit) => {
      requests.push({ url, body: init.body });
      return respond();
    }) as unknown as typeof fetch;

    const context: ConversationActionContext = {
      phoneNumber: "51900444001",
      channelQuery: "?channel=ca-1",
      refresh: async () => {
        refreshes++;
      },
      notify: { success: () => {}, error: (message) => errors.push(message) },
    };

    return { context, requests, errors, refreshes: () => refreshes };
  }

  const refuse = (status: number, code: string) => () =>
    new Response(JSON.stringify({ error: "In English", code }), { status });
  const accept = () => new Response(JSON.stringify({ success: true }));

  it("addresses the conversation's channel and reloads it", async () => {
    const { context, requests, errors, refreshes } = page(accept);

    expect(await sendMessage(context, "Hola")).toBe(true);

    expect(requests).toEqual([
      {
        url: "/api/conversations/51900444001/message?channel=ca-1",
        body: '{"content":"Hola"}',
      },
    ]);
    expect(refreshes()).toBe(1);
    expect(errors).toEqual([]);
  });

  it("says in Spanish why the server refused, and changes nothing", async () => {
    const taken = page(refuse(409, "taken"));
    expect(await takeOverConversation(taken.context)).toBe(false);
    expect(taken.errors).toEqual(["Otra persona ya atiende esta conversación"]);
    expect(taken.refreshes()).toBe(0);

    const busy = page(refuse(409, "busy"));
    expect(await releaseConversation(busy.context)).toBe(false);
    expect(busy.errors[0]).toContain("El asistente está respondiendo");
  });

  it("shows an error when the request never reaches the server", async () => {
    const { context, errors } = page(() => {
      throw new TypeError("Failed to fetch");
    });

    expect(await sendMessage(context, "Hola")).toBe(false);

    expect(errors[0]).toContain("Revisa tu conexión");
  });
});
