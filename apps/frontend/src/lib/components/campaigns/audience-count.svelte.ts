import type { Audience } from "@vendeya/types";
import { fetchApi } from "#lib/utils/api.js";

const TYPING_PAUSE_MS = 300;

export type AudienceCount =
  | { state: "none" }
  | { state: "counting" }
  | { state: "failed" }
  | { state: "counted"; people: number };

/** How many people an audience reaches, asked again each time it changes. */
export function useAudienceCount(audience: () => Audience | null) {
  let count = $state.raw<AudienceCount>({ state: "none" });
  // An equal audience is the same question, whatever object holds it.
  const question = $derived.by(() => {
    const current = audience();
    return current && JSON.stringify({ audience: current });
  });

  $effect(() => {
    const body = question;
    count = { state: body ? "counting" : "none" };
    if (!body) return;

    const request = new AbortController();
    const timer = setTimeout(() => ask(body, request.signal), TYPING_PAUSE_MS);

    return () => {
      clearTimeout(timer);
      request.abort();
    };
  });

  async function ask(body: string, signal: AbortSignal) {
    try {
      const answer = await fetchApi<{ count: number }>(
        "/api/campaigns/audience-count",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal,
        },
      );
      if (!signal.aborted) count = { state: "counted", people: answer.count };
    } catch {
      if (!signal.aborted) count = { state: "failed" };
    }
  }

  return {
    get current() {
      return count;
    },
  };
}
