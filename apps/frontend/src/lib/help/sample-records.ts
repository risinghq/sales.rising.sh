import type {
  AssistantUsage,
  AssistantVersions,
  DeliveryZone,
  OrderDetail,
  PaymentMethod,
  Promotion,
  StockLocation,
  StockRow,
} from "@vendeya/types";
import { limaDateString } from "#lib/utils/formatters.js";

/** What the guides show in the panel: the records of the sample clothing shop. */

const DAY = 86_400_000;
const daysFromNow = (days: number) => Date.now() + days * DAY;

const TENANT = { tenant_id: "sample", created_at: 0 };

export const LOCATIONS: StockLocation[] = [
  { ...TENANT, id: "gamarra", name: "Tienda Gamarra" },
  { ...TENANT, id: "almacen", name: "Almacén" },
];

export const ZONES: DeliveryZone[] = [
  {
    ...TENANT,
    id: "lima",
    name: "Lima Metropolitana",
    fee_cents: 10_00,
    is_active: 1,
  },
  {
    ...TENANT,
    id: "provincias",
    name: "Provincias",
    fee_cents: 18_00,
    is_active: 1,
  },
];

export const METHODS: PaymentMethod[] = [
  {
    ...TENANT,
    id: "yape",
    name: "Yape",
    instructions: "Al número de la tienda, a nombre de Tienda Aurora",
    is_active: 1,
  },
  {
    ...TENANT,
    id: "transferencia",
    name: "Transferencia",
    instructions: "Cuenta corriente en soles",
    is_active: 1,
  },
];

const stockRow = (
  product_id: string,
  product_name: string,
  variant_name: string,
  sku: string,
  price_cents: number,
  on_hand: number,
): StockRow => ({
  variant_id: sku,
  sku,
  variant_name,
  product_id,
  product_name,
  price_cents,
  is_active: 1,
  on_hand,
  reserved: 0,
  available: on_hand,
});

export const STOCK: StockRow[] = [
  stockRow("polo", "Polo piqué rojo", "M", "POLO-ROJO-M", 89_90, 3),
  stockRow("polo", "Polo piqué rojo", "L", "POLO-ROJO-L", 89_90, 5),
  stockRow("casaca", "Casaca denim", "M", "CASACA-M", 189_90, 1),
];

export const ASSISTANT: AssistantVersions = {
  published: {
    instructions:
      "Trata al cliente de tú, con frases cortas.\nSi pregunta por tallas, ofrece la guía de medidas.\nSi pide más de 12 prendas, pásalo a una persona.",
    faq: "¿Dónde están? En Gamarra, jirón Gamarra 650, tienda 204.\n¿A qué hora atienden? De lunes a sábado, de 10 a. m. a 8 p. m.",
    policies:
      "Cambios hasta 7 días después de la entrega, con la etiqueta puesta.\nLas prendas en oferta no tienen cambio.",
    stock_location_id: "gamarra",
    updated_at: 0,
  },
  draft: null,
};

const ORDER = { order_id: "sample-order" };

/** Confirmed and paid, so its next step is packing. */
export const ORDER_TO_PACK: OrderDetail = {
  id: ORDER.order_id,
  tenant_id: "sample",
  number: 1043,
  customer_id: "carmen",
  customer_name: "Carmen Rojas",
  customer_phone: "51987210456",
  channel_account_id: null,
  source: "assistant",
  location_id: "gamarra",
  shopify_order_id: null,
  status: "confirmed",
  payment_state: "paid",
  subtotal_cents: 189_90,
  delivery_fee_cents: 10_00,
  total_cents: 199_90,
  paid_cents: 199_90,
  notes: null,
  created_by: null,
  created_by_name: null,
  created_at: daysFromNow(-0.1),
  updated_at: daysFromNow(-0.1),
  customer: {
    ...TENANT,
    id: "carmen",
    name: "Carmen Rojas",
    phone: "51987210456",
    email: null,
    document_type: null,
    document_number: null,
    notes: null,
    updated_at: 0,
  },
  lines: [
    {
      ...ORDER,
      id: "line",
      variant_id: "CASACA-M",
      sku: "CASACA-M",
      name: "Casaca denim, talla M",
      unit_price_cents: 189_90,
      quantity: 1,
      discount_cents: 0,
      promotion: null,
      position: 0,
    },
  ],
  payments: [
    {
      ...ORDER,
      id: "payment",
      payment_method_id: "yape",
      method_name: "Yape",
      amount_cents: 199_90,
      status: "confirmed",
      reference: "04518827",
      created_by: null,
      created_at: daysFromNow(-0.08),
      decided_at: daysFromNow(-0.08),
    },
  ],
  shipment: {
    ...ORDER,
    id: "shipment",
    delivery_zone_id: "lima",
    zone_name: "Lima Metropolitana",
    recipient_name: "Carmen Rojas",
    recipient_phone: "51987210456",
    address_line: "Av. Arequipa 2450, dpto. 302",
    district: "Lince",
    city: "Lima",
    reference: "Frente al parque",
    carrier: null,
    tracking_code: null,
    shipped_at: null,
    delivered_at: null,
    created_at: daysFromNow(-0.1),
  },
  shopify_sync: null,
};

const promotion = { covers_all: false, is_active: true, created_at: 0 };

export const PROMOTIONS: Promotion[] = [
  {
    ...promotion,
    id: "polos",
    kind: "bundle",
    units: 2,
    price_cents: 160_00,
    product_ids: ["polo"],
    starts_on: null,
    ends_on: limaDateString(daysFromNow(12)),
  },
  {
    ...promotion,
    id: "casacas",
    kind: "percent",
    units: 1,
    percent: 15,
    product_ids: ["casaca"],
    starts_on: limaDateString(daysFromNow(5)),
    ends_on: limaDateString(daysFromNow(20)),
  },
  {
    ...promotion,
    id: "jeans",
    kind: "take_pay",
    units: 3,
    pay_units: 2,
    product_ids: ["jean"],
    starts_on: limaDateString(daysFromNow(-40)),
    ends_on: limaDateString(daysFromNow(-10)),
  },
];

/** The first day of next month, when the replies start again. */
function nextRenewal(): string {
  const [year = 0, month = 0] = limaDateString().split("-").map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
}

export const USAGE: AssistantUsage = {
  plan: "emprende",
  replies: { used: 312, limit: 1000 },
  trials: { used: 8, limit: 100 },
  renews_on: nextRenewal(),
  pause: null,
};
