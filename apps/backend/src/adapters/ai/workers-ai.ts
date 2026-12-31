import { env } from "cloudflare:workers";
import {
  createCompletion,
  createTranscription,
  type RunModel,
} from "@vendeya/intelligence";

/** The binding's types list one input per model, and the package builds its own. */
const run: RunModel = (model, input, options) =>
  env.AI.run(model as keyof AiModels, input as never, options);

export const complete = createCompletion(run);
export const transcribe = createTranscription(run);
