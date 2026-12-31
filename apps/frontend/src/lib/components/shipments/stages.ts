import type { OrderStatus } from "@vendeya/types";

type Stage = {
  /** Its name in the page's address. */
  id: string;
  label: string;
  statuses: readonly OrderStatus[];
  /** What the list says when nothing is in this stage. */
  empty: { title: string; description: string };
};

/** In the order the work goes: prepare, hand over, follow. */
export const SHIPMENT_STAGES = [
  {
    id: "preparar",
    label: "Por preparar",
    statuses: ["pending", "confirmed"],
    empty: {
      title: "Nada por preparar",
      description:
        "Un pedido con dirección de entrega aparece aquí. Los que se recogen en tienda están en Pedidos.",
    },
  },
  {
    id: "enviar",
    label: "Listos para enviar",
    statuses: ["packed"],
    empty: {
      title: "Nada listo para enviar",
      description:
        "Al marcar un pedido como empacado, pasa a esta lista hasta que sale.",
    },
  },
  {
    id: "camino",
    label: "En camino",
    statuses: ["shipped"],
    empty: {
      title: "Nada en camino",
      description: "Los pedidos enviados esperan aquí hasta que se entregan.",
    },
  },
  {
    id: "entregados",
    label: "Entregados",
    statuses: ["delivered"],
    empty: {
      title: "Ninguna entrega todavía",
      description: "Aquí quedan los últimos pedidos entregados.",
    },
  },
] as const satisfies readonly Stage[];

export type ShipmentStage = (typeof SHIPMENT_STAGES)[number];
