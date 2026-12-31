import type {
  StockLocation,
  StockMovementKind,
  StockRow,
} from "@vendeya/types";

export function variantLabel(row: StockRow): string {
  return row.variant_name
    ? `${row.product_name} · ${row.variant_name}`
    : row.product_name;
}

export const movementLabels: Record<StockMovementKind, string> = {
  receive: "Entrada",
  adjust: "Ajuste",
  reserve: "Reserva",
  release: "Reserva liberada",
  ship: "Despacho",
};

/** A stock change as a person says it. The API takes the last two as one signed adjustment. */
export type StockChange = "receive" | "add" | "remove";

export type MovementDraft = {
  variantId: string | null;
  change: StockChange;
  /** Null while its field is empty. Never negative: the change says the direction. */
  quantity: number | null;
  locationId: string | null;
  note: string;
};

export type MovementProblems = Partial<
  Record<"variantId" | "quantity" | "locationId", string>
>;

export function movementProblems(
  draft: MovementDraft,
  locations: readonly StockLocation[],
): MovementProblems {
  const problems: MovementProblems = {};
  if (!draft.variantId) problems.variantId = "Elige el producto";
  if (!Number.isInteger(draft.quantity) || draft.quantity! < 1)
    problems.quantity = "Escribe cuántas unidades";
  if (locations.length > 1 && !draft.locationId)
    problems.locationId = "Elige la ubicación";

  return problems;
}

/** The `POST /api/stock/movements` body. Call only without problems. */
export function movementBody(draft: MovementDraft) {
  const quantity = draft.quantity!;

  return {
    variant_id: draft.variantId,
    location_id: draft.locationId ?? undefined,
    kind: draft.change === "receive" ? "receive" : "adjust",
    quantity: draft.change === "remove" ? -quantity : quantity,
    note: draft.note.trim() || null,
  };
}
