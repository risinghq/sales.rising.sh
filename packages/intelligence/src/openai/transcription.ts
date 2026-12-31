import { toFile } from "openai";
import { createTextClient } from "./client";

export const TRANSCRIPTION_MODEL = "gpt-transcribe";

/** A customer is waiting, so a slow answer counts as none. */
const TIMEOUT_MS = 15_000;

/** OpenAI tells the format from the file name. */
const EXTENSIONS: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
};

export type TranscribeFn = (
  audio: Uint8Array<ArrayBuffer>,
  contentType: string | null,
) => Promise<string>;

/** The words of a recording in the language spoken, or "" when it has none. */
export function createTranscription(apiKey: string): TranscribeFn {
  const client = createTextClient(apiKey);
  return async (audio, contentType) => {
    const extension = EXTENSIONS[contentType ?? ""] ?? "ogg";
    const { text } = await client.audio.transcriptions.create(
      {
        model: TRANSCRIPTION_MODEL,
        file: await toFile(audio, `voice-note.${extension}`),
        response_format: "json",
      },
      { timeout: TIMEOUT_MS, maxRetries: 1 },
    );
    return text.trim();
  };
}
