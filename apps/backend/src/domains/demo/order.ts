import {
  DEMO_DELIVERY_CENTS,
  type DemoAnswer,
  type DemoOrder,
  type DemoRequest,
  discounts,
  type PricedLine,
  type Promotion,
} from "@vendeya/types";
import { soles } from "../assistant/tools/args.ts";

type Item = { product: number; units: number };

/** What the model passes to `take_order`, before the shop checks it. */
type OrderCall = {
  items: Item[];
  handover: "delivery" | "pickup";
  address: string;
};

const positive = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) > 0;

/** The call's arguments, or null when the model wrote them badly. */
export function readOrderCall(json: string): OrderCall | null {
  let call: { items?: unknown; handover?: unknown; address?: unknown };
  try {
    call = JSON.parse(json);
  } catch {
    return null;
  }

  const items = call?.items;
  if (!Array.isArray(items) || items.length === 0) return null;
  if (!items.every((i) => positive(i?.product) && positive(i?.units))) {
    return null;
  }

  const { handover } = call;
  if (handover !== "delivery" && handover !== "pickup") return null;

  const address = typeof call.address === "string" ? call.address.trim() : "";
  return { items, handover, address };
}

/** The sample promotion as a shop's, so an order prices it the same way. */
function asPromotion({ promotion }: DemoRequest): Promotion[] {
  if (!promotion) return [];
  return [
    {
      ...promotion.rule,
      id: "demo",
      covers_all: false,
      product_ids: [String(promotion.product)],
      starts_on: null,
      ends_on: null,
      is_active: true,
      created_at: 0,
    },
  ];
}

/** Units asked for by position in the catalog, one entry per product. */
function unitsByProduct(items: Item[]): Map<number, number> {
  const units = new Map<number, number>();
  for (const item of items) {
    const at = item.product - 1;
    units.set(at, (units.get(at) ?? 0) + item.units);
  }
  return units;
}

function priceOrder(
  demo: DemoRequest,
  units: Map<number, number>,
  address: string | null,
): DemoOrder {
  const priced: PricedLine[] = [...units].map(([at, quantity]) => ({
    productId: String(at),
    unitPriceCents: demo.products[at]!.price_cents,
    quantity,
  }));
  const taken = discounts(priced, asPromotion(demo));

  const lines = priced.map((line, i) => ({
    name: demo.products[Number(line.productId)]!.name,
    units: line.quantity,
    total_cents: line.unitPriceCents * line.quantity - taken[i]!.cents,
  }));
  const delivery_cents = address ? DEMO_DELIVERY_CENTS : 0;
  const total_cents = lines.reduce(
    (sum, line) => sum + line.total_cents,
    delivery_cents,
  );

  return {
    lines,
    address,
    delivery_cents,
    discount_cents: taken.reduce((sum, { cents }) => sum + cents, 0),
    total_cents,
  };
}

function confirmation(order: DemoOrder): string {
  const lines = order.lines.map(
    (line) => `${line.units} × ${line.name}: ${soles(line.total_cents)}`,
  );
  const delivery = order.address
    ? `Envío a ${order.address}: ${soles(order.delivery_cents)}`
    : "Recojo en tienda: gratis";

  return [
    "¡Listo! Ya registré tu pedido:",
    ...lines,
    delivery,
    `*Total: ${soles(order.total_cents)}*`,
    "Puedes pagar con Yape. Apenas llegue el pago, lo preparamos.",
  ].join("\n");
}

/** Takes the order the model asked for, or says what stops it. */
export function takeOrder(demo: DemoRequest, call: OrderCall): DemoAnswer {
  const units = unitsByProduct(call.items);

  for (const [at, wanted] of units) {
    const product = demo.products[at];
    if (!product) {
      return { reply: "¿Qué producto quieres llevar?", order: null };
    }
    if (product.stock === 0) {
      const reply = `Ahora no me queda ${product.name}. ¿Te muestro otra opción?`;
      return { reply, order: null };
    }
    if (wanted > product.stock) {
      const left = product.stock === 1 ? "queda 1" : `quedan ${product.stock}`;
      const reply = `De ${product.name} solo me ${left}. ¿Te lo separo?`;
      return { reply, order: null };
    }
  }

  const delivered = call.handover === "delivery";
  if (delivered && !call.address) {
    return { reply: "¿A qué dirección te lo envío?", order: null };
  }

  const order = priceOrder(demo, units, delivered ? call.address : null);
  return { reply: confirmation(order), order };
}
