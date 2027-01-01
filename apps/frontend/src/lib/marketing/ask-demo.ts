import {
  DEMO_LIMITS,
  type DemoAnswer,
  type DemoMessage,
  type DemoRequest,
} from "@vendeya/types";

/** The live answer, or null when the demo is paused, busy or unreachable. */
export async function askDemo(
  shop: Omit<DemoRequest, "messages">,
  messages: DemoMessage[],
): Promise<DemoAnswer | null> {
  try {
    const response = await fetch("/api/demo", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...shop,
        messages: messages.slice(-DEMO_LIMITS.messages),
      } satisfies DemoRequest),
    });
    return response.ok ? ((await response.json()) as DemoAnswer) : null;
  } catch {
    return null;
  }
}
