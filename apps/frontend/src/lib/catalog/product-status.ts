import type { ProductStatus } from "@vendeya/types";

type Tone = "success" | "warning" | "neutral";

/** What each status is called, and what it means for the assistant. */
export const PRODUCT_STATUS: Record<
  ProductStatus,
  { label: string; tone: Tone; meaning: string }
> = {
  active: {
    label: "Activo",
    tone: "success",
    meaning: "El asistente lo ofrece a tus clientes.",
  },
  draft: {
    label: "Borrador",
    tone: "warning",
    meaning: "Todavía no se ofrece.",
  },
  archived: {
    label: "Archivado",
    tone: "neutral",
    meaning: "Ya no se ofrece. Sus pedidos se conservan.",
  },
};
