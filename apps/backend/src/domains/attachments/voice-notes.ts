import { type Transcription, TRANSCRIPTION_MODEL } from "@vendeya/intelligence";
import type { ConversationRef } from "@vendeya/types";
import { transcribe } from "../../adapters/ai/workers-ai.ts";
import { privateFileStorage } from "../../adapters/storage/private-files.ts";
import { db } from "../../db/index.ts";
import { classifyLLMError } from "../../intelligence/llm-errors.ts";
import { trackLLMCall } from "../../intelligence/tracker.ts";
import { assistantPause } from "../../intelligence/usage.ts";
import {
  ensureStored,
  recentAttachments,
  type RecentAttachment,
} from "./index.ts";

/** What the parser writes for a voice note, until its words are known. */
export const VOICE_NOTE = "[Nota de voz]";
const WORDLESS_VOICE_NOTE = "[Nota de voz sin palabras]";

/** A customer rarely sends more in a row, and each one is a paid call. */
const MAX_PER_TURN = 5;
const WINDOW_MS = 24 * 60 * 60 * 1000;

async function writeWords(
  ref: ConversationRef,
  note: RecentAttachment,
): Promise<void> {
  const stored = await ensureStored(ref, note);
  const audio = stored && (await privateFileStorage.bytes(stored.storage_key));
  if (!audio) return;

  const started = Date.now();
  const call = {
    ref,
    operation: "voice_note",
    model: TRANSCRIPTION_MODEL,
    prompt: "",
    userMessage: VOICE_NOTE,
  };
  let heard: Transcription;
  try {
    heard = await transcribe(audio);
  } catch (error) {
    const { type, message } = classifyLLMError(error);
    await trackLLMCall({
      ...call,
      status: "error",
      errorType: type,
      errorMessage: message,
      latencyMs: Date.now() - started,
    });
    return;
  }
  await trackLLMCall({
    ...call,
    response: heard.text,
    status: "success",
    latencyMs: Date.now() - started,
    neurons: heard.neurons,
  });

  await db
    .updateTable("messages")
    .set({
      content: heard.text ? `${VOICE_NOTE} ${heard.text}` : WORDLESS_VOICE_NOTE,
    })
    .where("tenant_id", "=", ref.tenantId)
    .where("id", "=", note.message_id)
    .execute();
}

/**
 * Writes the words of each new voice note into its message, where the
 * assistant, the staff and the inbox read them. A note that cannot be
 * transcribed keeps its label and is tried again on the next turn.
 */
export async function transcribeVoiceNotes(
  ref: ConversationRef,
): Promise<void> {
  const notes = await recentAttachments(
    ref,
    "audio",
    Date.now() - WINDOW_MS,
    MAX_PER_TURN,
  );
  const unheard = notes.filter((note) => note.content === VOICE_NOTE);
  if (unheard.length === 0) return;

  if (await assistantPause(ref.tenantId, "replies")) return;
  await Promise.all(unheard.map((note) => writeWords(ref, note)));
}
