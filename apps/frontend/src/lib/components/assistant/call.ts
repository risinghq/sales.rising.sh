import type { AssistantCall } from "@vendeya/types";
import { formatPhone } from "#lib/utils/formatters.js";

/** Who the assistant was answering. */
export function callContact(call: AssistantCall): string {
  const phone = formatPhone(call.phone_number);
  if (call.is_simulation) return `Simulación ${phone}`;
  return call.customer_name ?? phone;
}

export const callSeconds = ({ latency_ms }: AssistantCall) =>
  latency_ms === null
    ? "–"
    : `${(latency_ms / 1000).toLocaleString("es-PE", { maximumFractionDigits: 1 })} s`;

export const callTokens = ({ tokens_total }: AssistantCall) =>
  tokens_total?.toLocaleString("es-PE") ?? "–";
