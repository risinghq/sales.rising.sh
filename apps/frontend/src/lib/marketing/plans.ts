import { MONTHLY_REPLIES, type Plan } from "@vendeya/types";

const whole = new Intl.NumberFormat("es-PE", { useGrouping: "always" });

/** The replies of the assistant a plan includes each month. */
export const monthlyReplies = (plan: Plan) =>
  whole.format(MONTHLY_REPLIES[plan]);

/** What the public pages say of each plan. */
export const PLANS = [
  {
    name: "Emprende",
    price: "S/ 99",
    soles: 99,
    description: "Para empezar a vender por WhatsApp.",
    features: [
      `${monthlyReplies("emprende")} respuestas del asistente al mes`,
      "1 número de WhatsApp",
      "Hasta 300 productos",
      "2 usuarios del equipo",
      "Asistente, pedidos y stock",
      "Links de pago TAYPI",
      "Importa tu catálogo desde Excel",
    ],
  },
  {
    name: "Crece",
    price: "S/ 249",
    soles: 249,
    description: "Para una tienda que ya vende todos los días.",
    features: [
      "Todo lo de Emprende",
      `${monthlyReplies("crece")} respuestas del asistente al mes`,
      "Hasta 3 números de WhatsApp",
      "Productos ilimitados",
      "6 usuarios del equipo",
      "Reportes de ventas",
      "Campañas y recordatorios",
      "Mensajes y comentarios de Instagram",
    ],
    featured: true,
    badge: "Recomendado",
  },
  {
    name: "Escala",
    price: "S/ 599",
    soles: 599,
    description: "Para operar varias tiendas o canales.",
    features: [
      "Todo lo de Crece",
      `${monthlyReplies("escala")} respuestas del asistente al mes`,
      "Números y usuarios ilimitados",
      "Sincronización con Shopify",
      "Ventas por anuncio de Meta",
      "Soporte prioritario",
    ],
  },
];
