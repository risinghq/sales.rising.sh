import type {
  AgentMessage,
  CompleteFn,
  Completion,
  CompletionRequest,
} from "../agent";
import type { RunModel } from "./run";

export const ASSISTANT_MODEL = "@cf/google/gemma-4-26b-a4b-it";

/** A WhatsApp reply is short; this only stops a runaway answer. */
const MAX_COMPLETION_TOKENS = 1024;

type ChatToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

type ChatResponse = {
  choices?: {
    message?: { content?: string | null; tool_calls?: ChatToolCall[] | null };
  }[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    /** What Cloudflare bills. It can be missing. */
    neurons?: number;
  };
};

function toChatMessage(message: AgentMessage): Record<string, unknown> {
  if (message.role === "tool") {
    return {
      role: "tool",
      tool_call_id: message.toolCallId,
      content: message.content,
    };
  }

  if (message.role === "assistant") {
    const calls = message.toolCalls ?? [];
    return {
      role: "assistant",
      content: message.content,
      ...(calls.length > 0 && {
        tool_calls: calls.map((call) => ({
          id: call.id,
          type: "function",
          function: { name: call.name, arguments: call.arguments },
        })),
      }),
    };
  }

  if (message.role === "user" && message.images?.length) {
    return {
      role: "user",
      content: [
        { type: "text", text: message.content },
        ...message.images.map((url) => ({
          type: "image_url",
          image_url: { url },
        })),
      ],
    };
  }

  return { role: message.role, content: message.content };
}

/** Thinking is off because a customer on WhatsApp is waiting for the reply. */
export function createCompletion(run: RunModel): CompleteFn {
  return async (request: CompletionRequest): Promise<Completion> => {
    const response = (await run(ASSISTANT_MODEL, {
      messages: request.messages.map(toChatMessage),
      tools: request.tools.map((tool) => ({
        type: "function",
        function: {
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
        },
      })),
      tool_choice: request.allowTools ? "auto" : "none",
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      chat_template_kwargs: { enable_thinking: false },
    })) as ChatResponse;

    const message = response.choices?.[0]?.message;
    const usage = response.usage;
    return {
      content: message?.content ?? null,
      toolCalls: (message?.tool_calls ?? []).map((call) => ({
        id: call.id,
        name: call.function.name,
        arguments: call.function.arguments,
      })),
      usage: usage
        ? {
            prompt: usage.prompt_tokens,
            completion: usage.completion_tokens,
            total: usage.total_tokens,
            neurons: usage.neurons ?? 0,
          }
        : null,
    };
  };
}
