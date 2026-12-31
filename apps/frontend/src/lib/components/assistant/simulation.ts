import type { Conversation } from "@vendeya/types";
import { fetchApi } from "#lib/utils/api.js";
import { formatPhone } from "#lib/utils/formatters.js";

/** The one simulation that holds a copy of a real conversation. */
const COPY_PHONE = "51999999999";

export const simulationName = ({
  phone_number,
}: Pick<Conversation, "phone_number">) =>
  phone_number === COPY_PHONE
    ? "Conversación copiada"
    : formatPhone(phone_number);

export const startSimulation = () =>
  fetchApi<Conversation>("/api/simulator/conversations", { method: "POST" });
