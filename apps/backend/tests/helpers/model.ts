import { env } from "cloudflare:workers";
import { TRANSCRIPTION_MODEL } from "@vendeya/intelligence";

/** What the model answers when the test scripted nothing more. */
export const DEFAULT_REPLY = "Hola, ¿en qué te puedo ayudar?";

/** What each scripted chat call costs. */
export const CALL_NEURONS = 5;

type Answer =
  | { content: string }
  | { toolCalls: { name: string; arguments: Record<string, unknown> }[] }
  | { failure: string };

/** One request the turn sent to the model, as Workers AI received it. */
export type ModelRequest = {
  /** `content` is a list of parts when the message carries a photo. */
  messages: { role: string; content: string | null; tool_call_id?: string }[];
  tool_choice: string;
  tools: { function: { name: string } }[];
};

function completion(
  answer: Exclude<Answer, { failure: string }>,
): Record<string, unknown> {
  const toolCalls =
    "toolCalls" in answer
      ? answer.toolCalls.map((call) => ({
          id: `call_${crypto.randomUUID()}`,
          type: "function",
          function: {
            name: call.name,
            arguments: JSON.stringify(call.arguments),
          },
        }))
      : undefined;
  return {
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: "content" in answer ? answer.content : null,
          ...(toolCalls && { tool_calls: toolCalls }),
        },
        finish_reason: toolCalls ? "tool_calls" : "stop",
      },
    ],
    usage: {
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
      neurons: CALL_NEURONS,
    },
  };
}

/**
 * Stands in for the Workers AI binding, which only answers at Cloudflare.
 * It replaces `env.AI` until it is restored.
 */
export function fakeModel() {
  const requests: ModelRequest[] = [];
  const script: Answer[] = [];
  const heard: string[] = [];
  const bindings = env as { AI: unknown };
  const real = bindings.AI;
  let hook: (call: number) => Promise<void> | void = () => {};

  function transcribe() {
    const text = heard.shift();
    if (text === undefined) throw new Error("bad audio");
    return { text, transcription_info: { language: "es", duration: 6 } };
  }

  async function chat(input: ModelRequest) {
    requests.push(structuredClone(input));
    await hook(requests.length);
    const answer = script.shift() ?? { content: DEFAULT_REPLY };
    if ("failure" in answer) throw new Error(answer.failure);
    return completion(answer);
  }

  bindings.AI = {
    run: async (model: string, input: ModelRequest) =>
      model === TRANSCRIPTION_MODEL ? transcribe() : chat(input),
  };

  return {
    requests,
    /** The next model call answers the customer with `content`. */
    says(content: string) {
      script.push({ content });
    },
    /** The next voice note says `words`. An unscripted one is refused. */
    hears(words: string) {
      heard.push(words);
    },
    /** The next model call asks for these tools. */
    calls(
      ...toolCalls: { name: string; arguments: Record<string, unknown> }[]
    ) {
      script.push({ toolCalls });
    },
    /** The next model call throws. */
    fails(failure = "fake model failure") {
      script.push({ failure });
    },
    /**
     * Runs `next` on each call, numbered from 1, before the call is answered.
     * An answer it scripts, with nothing scripted before it, answers that call.
     */
    onCall(next: (call: number) => Promise<void> | void) {
      hook = next;
    },
    restore() {
      bindings.AI = real;
    },
  };
}

export type FakeModel = ReturnType<typeof fakeModel>;
