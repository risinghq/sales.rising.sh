/** A conversation as the assistant model reads it, provider-neutral. */
export type AgentMessage =
  | { role: "system"; content: string }
  /** `images` are data URLs. */
  | { role: "user"; content: string; images?: string[] }
  | { role: "assistant"; content: string | null; toolCalls?: ToolCall[] }
  | { role: "tool"; toolCallId: string; content: string };

export type ToolCall = {
  id: string;
  name: string;
  /** The arguments as the model wrote them: JSON, possibly malformed. */
  arguments: string;
};

export type ToolSpec = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};

export type CompletionRequest = {
  messages: AgentMessage[];
  tools: readonly ToolSpec[];
  /** False makes the model answer in text without calling a tool. */
  allowTools: boolean;
};

/** `neurons` is the unit Cloudflare bills Workers AI in. */
export type ModelUsage = {
  prompt: number;
  completion: number;
  total: number;
  neurons: number;
};

export type Completion = {
  content: string | null;
  toolCalls: ToolCall[];
  usage: ModelUsage | null;
};

/** One model call. Throws what Workers AI throws. */
export type CompleteFn = (request: CompletionRequest) => Promise<Completion>;
