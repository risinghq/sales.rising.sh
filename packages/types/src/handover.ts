/** How long a person's hold on a conversation outlives its last message. */
export const IDLE_HOLD_HOURS = 3;

/** The reasons the system itself hands a conversation over for. */
const HANDOVER_CODES: Record<string, string> = {
  ai_replies_used_up: "Se acabaron las respuestas del plan de este mes",
  ai_paused_today: "El asistente está en pausa hasta mañana",
  assistant_unavailable:
    "El asistente creó el pedido, pero no pudo terminar de responder",
  owner_replied: "Respondiste desde el celular",
  reply_undeliverable: "No se pudo entregar una respuesta al cliente",
  turn_failed: "El asistente no pudo responder al cliente",
};

/** A stored reason as people read it. The assistant writes its own in words. */
export const handoverText = (reason: string) =>
  HANDOVER_CODES[reason] ?? reason;
