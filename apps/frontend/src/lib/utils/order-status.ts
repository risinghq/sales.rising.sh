import type { OrderStatus, PaymentState, PaymentStatus } from "@vendeya/types";

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  packed: "Empacado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export function orderStatusLabel(status: string): string {
  return orderStatusLabels[status as OrderStatus] ?? status;
}

type Tone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";

/** One hue for work under way; amber only while the order waits for a yes. */
const statusTones: Record<OrderStatus, Tone> = {
  pending: "warning",
  confirmed: "info",
  packed: "info",
  shipped: "accent",
  delivered: "success",
  cancelled: "neutral",
};

export function orderStatusTone(status: string): Tone {
  return statusTones[status as OrderStatus] ?? "neutral";
}

/**
 * The button that moves an order to a status. `delivered` from `packed` is
 * a pickup, so it says so.
 */
export function transitionLabel(from: OrderStatus, to: OrderStatus): string {
  if (to === "delivered" && from === "packed") return "Entregado en tienda";
  const labels: Record<OrderStatus, string> = {
    pending: "Pendiente",
    confirmed: "Aceptar",
    packed: "Marcar empacado",
    shipped: "Marcar enviado",
    delivered: "Marcar entregado",
    cancelled: "Cancelar pedido",
  };
  return labels[to];
}

export const paymentStateLabels: Record<PaymentState, string> = {
  unpaid: "Sin pagar",
  partial: "Pago parcial",
  paid: "Pagado",
};

export function paymentStateTone(state: PaymentState): Tone {
  return state === "paid"
    ? "success"
    : state === "partial"
      ? "info"
      : "warning";
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Por confirmar",
  confirmed: "Confirmado",
  rejected: "Rechazado",
};

export function paymentStatusTone(status: PaymentStatus): Tone {
  return status === "confirmed"
    ? "success"
    : status === "rejected"
      ? "danger"
      : "warning";
}

/** Orders are numbered per business from 1001; people read them with a #. */
export function orderLabel(number: number): string {
  return `#${number}`;
}
