/** Runs a Workers AI model: `env.AI.run`, or a stand-in for it in a test. */
export type RunModel = (
  model: string,
  input: Record<string, unknown>,
  options?: { signal?: AbortSignal },
) => Promise<unknown>;
