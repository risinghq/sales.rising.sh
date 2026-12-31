import type { Audience, AudienceKind } from "@vendeya/types";
import { pluralize } from "#lib/utils/formatters.js";

export type CampaignDraft = {
  name: string;
  templateId: string | null;
  audienceKind: AudienceKind;
  category: string | null;
  productId: string | null;
  days: number | null;
  phones: string;
  when: "now" | "later";
  /** As the date and time input writes it, in the browser's zone. */
  scheduledAt: string;
};

export type CampaignProblems = {
  name?: string;
  templateId?: string;
  audience?: string;
  scheduledAt?: string;
};

const MAX_PHONES = 10_000;
const MAX_DAYS = 3650;

export const emptyCampaign = (): CampaignDraft => ({
  name: "",
  templateId: null,
  audienceKind: "all",
  category: null,
  productId: null,
  days: 45,
  phones: "",
  when: "now",
  scheduledAt: "",
});

/** One phone per line, or split by commas; a phone keeps its own spaces. */
export function phonesIn(text: string): string[] {
  return text
    .split(/[\n,;]+/)
    .map((phone) => phone.trim())
    .filter((phone) => /\d/.test(phone));
}

/** The audience the form describes, or null while it is incomplete. */
export function audienceOf(draft: CampaignDraft): Audience | null {
  switch (draft.audienceKind) {
    case "all":
      return { kind: "all" };
    case "category":
      return draft.category
        ? { kind: "category", category: draft.category }
        : null;
    case "product":
      return draft.productId
        ? { kind: "product", product_id: draft.productId }
        : null;
    case "inactive":
      return draft.days && draft.days <= MAX_DAYS
        ? { kind: "inactive", days: draft.days }
        : null;
    case "phones": {
      const phones = phonesIn(draft.phones);
      return phones.length > 0 && phones.length <= MAX_PHONES
        ? { kind: "phones", phones }
        : null;
    }
  }
}

function audienceProblem(draft: CampaignDraft): string | undefined {
  if (audienceOf(draft)) return undefined;

  switch (draft.audienceKind) {
    case "category":
      return "Elige una categoría";
    case "product":
      return "Elige un producto";
    case "inactive":
      return `Escribe entre 1 y ${MAX_DAYS} días`;
    default:
      return phonesIn(draft.phones).length > MAX_PHONES
        ? "Pega hasta 10 000 números por campaña"
        : "Pega al menos un número";
  }
}

export function campaignProblems(
  draft: CampaignDraft,
  now = Date.now(),
): CampaignProblems {
  const problems: CampaignProblems = {};
  if (!draft.name.trim()) problems.name = "Ponle un nombre";
  if (!draft.templateId) problems.templateId = "Elige una plantilla";

  const audience = audienceProblem(draft);
  if (audience) problems.audience = audience;

  const isFuture = new Date(draft.scheduledAt).getTime() > now;
  if (draft.when === "later" && !isFuture)
    problems.scheduledAt = "Elige una fecha y hora que no hayan pasado";

  return problems;
}

/** Who a sent campaign went to, for its details. */
export function audienceText(
  audience: Audience,
  productName: (id: string) => string | undefined,
): string {
  switch (audience.kind) {
    case "all":
      return "Todos los clientes";
    case "category":
      return `Compraron de ${audience.category}`;
    case "product":
      return `Compraron ${productName(audience.product_id) ?? "un producto que ya no existe"}`;
    case "inactive":
      return `Sin comprar ni escribir en ${audience.days} ${pluralize(audience.days, "día", "días")}`;
    case "phones":
      return "Lista de números";
  }
}
