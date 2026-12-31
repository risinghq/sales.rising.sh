import type { RunModel } from "./run";

export const TRANSCRIPTION_MODEL = "@cf/openai/whisper-large-v3-turbo";

/** A customer is waiting, so a slow answer counts as none. */
const TIMEOUT_MS = 15_000;

/**
 * The model reports how long the audio was and not what it cost. The price is
 * on https://developers.cloudflare.com/workers-ai/platform/pricing/.
 */
const NEURONS_PER_MINUTE = 46.63;

/** `String.fromCharCode` takes its bytes as arguments, and those have a limit. */
const CHUNK_BYTES = 0x8000;

export type Transcription = { text: string; neurons: number };

export type TranscribeFn = (
  audio: Uint8Array<ArrayBuffer>,
) => Promise<Transcription>;

type WhisperResponse = {
  text?: string;
  transcription_info?: { duration?: number };
};

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let start = 0; start < bytes.length; start += CHUNK_BYTES)
    binary += String.fromCharCode(
      ...bytes.subarray(start, start + CHUNK_BYTES),
    );
  return btoa(binary);
}

/** The words of a recording in the language spoken, or "" when it has none. */
export function createTranscription(run: RunModel): TranscribeFn {
  return async (audio) => {
    const response = (await run(
      TRANSCRIPTION_MODEL,
      { audio: toBase64(audio), vad_filter: true },
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    )) as WhisperResponse;

    const seconds = response.transcription_info?.duration ?? 0;
    return {
      text: (response.text ?? "").trim(),
      neurons: (seconds / 60) * NEURONS_PER_MINUTE,
    };
  };
}
