import type {
  ConversationListItem,
  ConversationMessage,
  DemoMessage,
  DemoOrder,
  Product,
} from "@vendeya/types";
import type { OrderRow } from "#lib/components/orders/order-table.svelte";
import { formatCents } from "#lib/utils/money.js";
import { orderLabel } from "#lib/utils/order-status.js";
import { SHOP_TYPES } from "./shop-types.js";

/** The shop the home page opens: the visitor buys from it and sees its panel. */
export const SAMPLE_SHOP = SHOP_TYPES[0]!;

/** Who the visitor is to the shop. */
export const BUYER = "Camila Ríos";
export const BUYER_ORDER = 1043;

const MINUTE = 60_000;
const PHOTO = "/landing/photos/ropa.webp";

const [polo] = SAMPLE_SHOP.rows;

/** What the buyer and the assistant said before the visitor arrives. */
export const SAMPLE_OPENING: DemoMessage[] = [
  { from: "customer", text: SAMPLE_SHOP.questions[0]!.text },
  {
    from: "assistant",
    text: `Sí, me quedan ${polo!.stock} en M, a S/\u00a0${formatCents(polo!.priceCents)}. ¿Te separo uno?`,
  },
];

/** An order from the chat, and whether the visitor paid it. */
export type DemoSale = DemoOrder & { isPaid: boolean };

/** What the shop writes in the chat when the payment arrives. */
export const paidMessage = (totalCents: number) =>
  `¡Gracias! Recibimos tu pago de S/\u00a0${formatCents(totalCents)}. El pedido ${orderLabel(BUYER_ORDER)} está pagado.`;

/** The words of the alert the panel sends for a new order. */
export const orderAlert = (
  customer: string,
  number: number,
  totalCents: number,
) =>
  `${customer} generó orden ${orderLabel(number)} por S/\u00a0${formatCents(totalCents)}.`;

const ago = (minutes: number) => Date.now() - minutes * MINUTE;

export function sampleOrders(order: DemoSale | null): OrderRow[] {
  const placed: OrderRow[] = order
    ? [
        {
          id: "buyer",
          number: BUYER_ORDER,
          customer_name: BUYER,
          status: "pending",
          payment_state: order.isPaid ? "paid" : "unpaid",
          paid_cents: order.isPaid ? order.total_cents : 0,
          total_cents: order.total_cents,
          created_at: Date.now(),
        },
      ]
    : [];

  const earlier: [
    string,
    OrderRow["status"],
    OrderRow["payment_state"],
    number,
    number,
  ][] = [
    ["Rosa Quispe", "confirmed", "paid", 189_90, 125],
    ["Diego Salazar", "pending", "unpaid", 99_90, 190],
    ["Lucía Paredes", "packed", "paid", 170_00, 1500],
    ["Marco Huamán", "shipped", "paid", 89_90, 1700],
    ["Andrea Torres", "delivered", "paid", 279_80, 3100],
  ];

  return [
    ...placed,
    ...earlier.map(([customer_name, status, payment_state, cents, age], i) => ({
      id: `earlier-${i}`,
      number: BUYER_ORDER - 1 - i,
      customer_name,
      status,
      payment_state,
      paid_cents: payment_state === "paid" ? cents : 0,
      total_cents: cents,
      created_at: ago(age),
    })),
  ];
}

const product = (
  id: string,
  name: string,
  category: string,
  variant_count: number,
  rest: Partial<Product> = {},
): Product => ({
  id,
  tenant_id: "sample",
  name,
  description: null,
  status: "active",
  category,
  brand: "Aurora",
  model: null,
  specs_json: null,
  shopify_product_id: null,
  created_at: 0,
  variant_count,
  cover_url: null,
  ...rest,
});

export const SAMPLE_PRODUCTS: Product[] = [
  product("polo", "Polo piqué rojo", "Polos", 8, { cover_url: PHOTO }),
  product("casaca", "Casaca denim", "Casacas", 6),
  product("jean", "Jean recto azul", "Pantalones", 10),
  product("vestido", "Vestido midi lino", "Vestidos", 5),
  product("zapatilla", "Zapatilla urbana", "Calzado", 12),
  product("gorro", "Gorro de lana", "Accesorios", 2, { status: "draft" }),
];

export type SampleChat = {
  conversation: ConversationListItem;
  messages: ConversationMessage[];
};

type Said = [from: DemoMessage["from"], text: string];

function sampleChat(
  phone_number: string,
  customer_name: string,
  minutes: number,
  said: Said[],
  handover_reason: string | null = null,
): SampleChat {
  const last_activity_at = ago(minutes);
  const place = {
    tenant_id: "sample",
    channel_account_id: "sample",
    phone_number,
  };
  const messages = said.map(
    ([from, content], i): ConversationMessage => ({
      ...place,
      id: `${phone_number}-${i}`,
      direction: from === "customer" ? "inbound" : "outbound",
      type: "text",
      content: content.replaceAll("*", ""),
      status: "sent",
      product_id: null,
      created_at: last_activity_at - (said.length - 1 - i) * 20_000,
    }),
  );
  const last = messages.at(-1)!;

  return {
    conversation: {
      ...place,
      customer_name,
      last_activity_at,
      handover_reason,
      status: handover_reason ? "human_takeover" : "active",
      is_simulation: 0,
      assigned_agent: null,
      assignment_notified_at: null,
      ad_source_id: null,
      ad_headline: null,
      ad_ctwa_clid: null,
      ad_received_at: null,
      last_message: last.content,
      last_message_type: last.type,
      last_message_direction: last.direction,
    },
    messages,
  };
}

/** The shop's inbox, with the visitor's own chat on top. */
export const sampleChats = (visitor: DemoMessage[]): SampleChat[] => [
  sampleChat(
    "51987654321",
    BUYER,
    0,
    visitor.map(({ from, text }): Said => [from, text]),
  ),
  sampleChat(
    "51976543210",
    "Diego Salazar",
    34,
    [
      ["customer", "Hola, quiero 40 polos para mi empresa"],
      ["assistant", "Para esa cantidad te atiende una persona. Ya le avisé."],
    ],
    "Pide precio por mayor",
  ),
  sampleChat("51965432109", "Rosa Quispe", 125, [
    ["customer", "¿Tienen la casaca denim en M?"],
    ["assistant", "Sí, me queda 1 a S/ 189.90. ¿Te la separo?"],
    ["customer", "Sí, la recojo en tienda"],
    ["assistant", "Listo, es tuya. Te mando el link de pago."],
  ]),
  sampleChat("51954321098", "Lucía Paredes", 1500, [
    ["customer", "¿Ya salió mi pedido?"],
    ["assistant", "Ya está empacado. Sale hoy en la tarde."],
  ]),
];
