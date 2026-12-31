import type {
  CampaignStatus,
  ParamField,
  TemplateCategory,
  TemplateStatus,
} from "@vendeya/types";
import { ApiError } from "#lib/utils/api.js";

type Tone = "neutral" | "info" | "success" | "warning" | "danger";
type Status = { label: string; tone: Tone };

export const TEMPLATE_STATUS: Record<TemplateStatus, Status> = {
  pending: { label: "En revisión", tone: "warning" },
  approved: { label: "Aprobada", tone: "success" },
  rejected: { label: "Rechazada", tone: "danger" },
  paused: { label: "Pausada por Meta", tone: "neutral" },
  disabled: { label: "Desactivada por Meta", tone: "neutral" },
};

export const CAMPAIGN_STATUS: Record<CampaignStatus, Status> = {
  scheduled: { label: "Programada", tone: "info" },
  sending: { label: "Enviando", tone: "warning" },
  sent: { label: "Enviada", tone: "success" },
  failed: { label: "No se envió", tone: "danger" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

export const CATEGORY_LABEL: Record<TemplateCategory, string> = {
  marketing: "Promoción",
  utility: "Aviso",
};

export const FIELD_LABEL: Record<ParamField, string> = {
  customer_name: "Nombre del cliente",
  order_number: "Número de pedido",
  order_total: "Total del pedido",
  pay_link: "Link de pago",
};

const LANGUAGE_LABEL: Record<string, string> = {
  es: "Español",
  es_MX: "Español (México)",
  es_AR: "Español (Argentina)",
  es_CO: "Español (Colombia)",
  es_ES: "Español (España)",
  en_US: "Inglés (Estados Unidos)",
};

export const languageLabel = (language: string) =>
  LANGUAGE_LABEL[language] ?? language;

/** `oferta_de_fiestas`, the only shape Meta accepts, as "Oferta de fiestas". */
export function readableName(name: string): string {
  const words = name.replaceAll("_", " ").trim();

  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Meta's reasons for a rejected template, as its webhook names them. */
const REJECTIONS: Record<string, string> = {
  ABUSIVE_CONTENT: "Meta lo considera ofensivo o abusivo.",
  INCORRECT_CATEGORY: "El tipo no corresponde: es una promoción, no un aviso.",
  INVALID_FORMAT: "El formato no es válido. Revisa los datos entre llaves.",
  PROMOTIONAL: "Es una promoción registrada como aviso.",
  SCAM: "Meta lo considera un posible engaño.",
  TAG_CONTENT_MISMATCH: "El tipo o el idioma no corresponden al mensaje.",
};

export const rejectionText = (reason: string | null): string =>
  (reason && REJECTIONS[reason]) || "Meta no dio un motivo.";

/** What to do about a refusal, by the code the API answers. */
const REFUSALS: Record<string, string> = {
  no_channel_account:
    "Conecta tu número de WhatsApp en Administración, Canales, y vuelve a intentarlo.",
  name_taken: "Ya tienes una plantilla con ese nombre en ese idioma.",
  template_not_found: "Esa plantilla ya no existe. Elige otra.",
  template_not_approved: "Meta no tiene aprobada esa plantilla. Elige otra.",
  template_needs_order:
    "Esa plantilla nombra un pedido y aquí no hay ninguno. Elige otra.",
};

export function refusalText(reason: string | null | undefined): string | null {
  return (reason && REFUSALS[reason]) || null;
}

export function refusalOf(error: unknown, otherwise: string): string {
  return (error instanceof ApiError && refusalText(error.code)) || otherwise;
}
