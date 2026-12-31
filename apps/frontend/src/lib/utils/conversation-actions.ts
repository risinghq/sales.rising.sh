import type { ConversationRefusal } from "@vendeya/types";
import { ApiError, fetchApi } from "./api.ts";

/** What an action needs from the page that runs it. */
export type ConversationActionContext = {
  phoneNumber: string;
  /** The `?channel=` query the page addresses the conversation with, or "". */
  channelQuery: string;
  /** Reloads the conversation after the request went through. */
  refresh: () => Promise<void>;
  notify: {
    success: (message: string) => void;
    error: (message: string) => void;
  };
};

const REFUSALS: Record<ConversationRefusal, string> = {
  taken: "Otra persona ya atiende esta conversación",
  busy: "El asistente está respondiendo. Intenta de nuevo en un momento",
  not_assigned: "Esta conversación ya no está asignada a ti",
  empty: "Escribe un mensaje",
  number_inactive:
    "El número de WhatsApp de esta conversación está inactivo. No se envió nada",
  not_sent: "WhatsApp rechazó el mensaje. El cliente no lo recibió",
  try_later:
    "WhatsApp no acepta mensajes en este momento. Intenta de nuevo en un momento",
  unconfirmed:
    "WhatsApp no confirmó el mensaje. Es posible que el cliente no lo haya recibido",
};

function reasonOf(error: unknown): string {
  const code = error instanceof ApiError ? error.code : undefined;
  return (
    REFUSALS[code as ConversationRefusal] ??
    "No se pudo completar. Revisa tu conexión e intenta de nuevo"
  );
}

/**
 * Posts one action to the conversation. A refusal is shown to the person, and
 * the conversation is left as the page loaded it.
 */
async function post(
  context: ConversationActionContext,
  action: string,
  options: { body?: object; done?: string } = {},
): Promise<boolean> {
  const { phoneNumber, channelQuery, refresh, notify } = context;
  try {
    await fetchApi(
      `/api/conversations/${phoneNumber}/${action}${channelQuery}`,
      {
        method: "POST",
        ...(options.body && {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(options.body),
        }),
      },
    );
  } catch (error) {
    notify.error(reasonOf(error));
    return false;
  }

  if (options.done) notify.success(options.done);
  await refresh();
  return true;
}

export const takeOverConversation = (context: ConversationActionContext) =>
  post(context, "takeover");

/** Accepting an assignment is a takeover by the agent it was assigned to. */
export const acceptAssignment = takeOverConversation;

export const declineAssignment = (context: ConversationActionContext) =>
  post(context, "decline-assignment", {
    done: "Asignación rechazada. Pasa a otra persona del equipo",
  });

export const releaseConversation = (context: ConversationActionContext) =>
  post(context, "release", { done: "El asistente vuelve a responder" });

export const sendMessage = (
  context: ConversationActionContext,
  content: string,
) => post(context, "message", { body: { content } });
