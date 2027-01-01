import type { AgentMessage } from "@vendeya/intelligence";
import type { DemoAnswer, DemoRequest } from "@vendeya/types";
import { complete } from "../../adapters/ai/workers-ai.ts";
import { toWhatsAppText } from "../assistant/whatsapp-text.ts";
import { readOrderCall, takeOrder } from "./order.ts";
import { demoPrompt, TAKE_ORDER } from "./prompt.ts";
import { countDemoNeurons } from "./usage.ts";

function history(demo: DemoRequest): AgentMessage[] {
  return demo.messages.map(({ from, text }) => ({
    role: from === "customer" ? "user" : "assistant",
    content: text,
  }));
}

/**
 * Answers the last message of a demo chat with one model call. The reply to an
 * order is the shop's own text, so its total is never the model's arithmetic.
 */
export async function answerDemo(demo: DemoRequest): Promise<DemoAnswer> {
  const { content, toolCalls, usage } = await complete({
    messages: [{ role: "system", content: demoPrompt(demo) }, ...history(demo)],
    tools: [TAKE_ORDER],
    allowTools: true,
  });
  if (usage) await countDemoNeurons(usage.neurons);

  const call = toolCalls.find(({ name }) => name === TAKE_ORDER.name);
  const order = call ? readOrderCall(call.arguments) : null;
  if (order) return takeOrder(demo, order);

  const reply = toWhatsAppText(content?.trim() ?? "");
  if (reply === "") throw new Error("The model gave the demo no answer");
  return { reply, order: null };
}
