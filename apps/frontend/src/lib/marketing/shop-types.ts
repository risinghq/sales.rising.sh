import type { DemoMessage } from "@vendeya/types";
import type {
  SamplePromotion,
  SampleQuestion,
  SampleRow,
} from "./sample-answer.js";

/** Something that matters in a trade and the product does today. */
export type ShopPoint = {
  title: string;
  text: string;
  /** The bit of chat where it happens. */
  chat: (DemoMessage & { photo?: string })[];
};

/** A public page for one kind of shop, with the catalog its example uses. */
export type ShopType = {
  slug: string;
  /** Finishes "VendeYa para …". */
  name: string;
  title: string;
  lead: string;
  shopName: string;
  rows: SampleRow[];
  promotion: SamplePromotion;
  questions: SampleQuestion[];
  points: ShopPoint[];
  /** A modest guess at what a customer spends, where the calculator starts. */
  ticketSoles: number;
  /** What it does not do, so nobody finds out after paying. */
  limits: string[];
};

export const SHOP_TYPES: ShopType[] = [
  {
    slug: "ropa",
    name: "ropa y calzado",
    title: "Vende ropa por WhatsApp sin revisar tallas a mano",
    lead: "Te preguntan “¿hay en M?” todo el día. El asistente mira tu catálogo, responde por talla y color, y toma el pedido.",
    shopName: "Tienda Aurora",
    ticketSoles: 90,
    rows: [
      {
        id: "polo-m",
        productId: "polo",
        name: "Polo piqué rojo en talla M",
        priceCents: 89_90,
        stock: 3,
      },
      {
        id: "polo-l",
        productId: "polo",
        name: "Polo piqué rojo en talla L",
        priceCents: 89_90,
        stock: 5,
      },
      {
        id: "casaca-m",
        productId: "casaca",
        name: "Casaca denim en talla M",
        priceCents: 189_90,
        stock: 1,
      },
    ],
    promotion: {
      rule: { kind: "bundle", units: 2, price_cents: 160_00 },
      productId: "polo",
    },
    questions: [
      {
        text: "¿Tienen el polo rojo en M?",
        wants: { rowId: "polo-m", units: 1 },
        insteadId: "polo-l",
      },
      {
        text: "Quiero dos polos rojos en M",
        wants: { rowId: "polo-m", units: 2 },
        insteadId: "polo-l",
      },
      {
        text: "¿Venden shorts?",
        wants: { missing: "shorts" },
        insteadId: "polo-m",
      },
    ],
    points: [
      {
        title: "Cada talla y color, con su stock",
        text: "Un polo en cuatro tallas y tres colores son doce variantes. VendeYa las arma por ti, y cada una lleva su precio, su stock y sus fotos.",
        chat: [
          { from: "customer", text: "¿El polo rojo lo tienes en L?" },
          {
            from: "assistant",
            text: "Sí, en L me quedan 5, a S/ 89.90. ¿Te separo uno?",
          },
        ],
      },
      {
        title: "Te mandan una foto y la reconoce",
        text: "El cliente envía una captura y pregunta si la tienes. El asistente busca algo igual en tu catálogo y avisa cuando no está seguro.",
        chat: [
          {
            from: "customer",
            text: "¿Tienen este?",
            photo: "/landing/photos/ropa.webp",
          },
          {
            from: "assistant",
            text: "Se parece a nuestro polo piqué rojo, a S/ 89.90. ¿Es el que buscas?",
          },
        ],
      },
      {
        title: "Sabes qué talla te falta",
        text: "Cuando piden algo agotado, queda en una lista con el chat del cliente. Así sabes qué reponer y a quién escribirle.",
        chat: [
          { from: "customer", text: "¿Y la casaca en S?" },
          {
            from: "assistant",
            text: "En S se me agotó. En M me queda una, a S/ 189.90. ¿Te sirve?",
          },
        ],
      },
    ],
    limits: [
      "No adivina cómo entalla una prenda. Responde con lo que escribiste en tu catálogo o le pasa el chat a tu equipo.",
      "No acepta cambios ni devoluciones por su cuenta. Explica tu política y tu equipo decide.",
    ],
  },
  {
    slug: "belleza",
    name: "perfumería y belleza",
    title: "Vende perfumes y maquillaje sin repetir precios todo el día",
    lead: "Cada tamaño y cada tono tiene su precio. El asistente responde con el correcto, ofrece tus promociones y toma el pedido.",
    shopName: "Lila Belleza",
    ticketSoles: 120,
    rows: [
      {
        id: "perfume-50",
        productId: "perfume",
        name: "Perfume Jazmín de 50 ml",
        priceCents: 119_00,
        stock: 6,
      },
      {
        id: "perfume-100",
        productId: "perfume",
        name: "Perfume Jazmín de 100 ml",
        priceCents: 179_00,
        stock: 2,
      },
      {
        id: "labial",
        productId: "labial",
        name: "Labial mate en tono Terracota",
        priceCents: 35_00,
        stock: 12,
      },
    ],
    promotion: {
      rule: { kind: "take_pay", units: 3, pay_units: 2 },
      productId: "labial",
    },
    questions: [
      {
        text: "¿Cuánto está el perfume de 100 ml?",
        wants: { rowId: "perfume-100", units: 1 },
        insteadId: "perfume-50",
      },
      {
        text: "Quiero 3 labiales Terracota",
        wants: { rowId: "labial", units: 3 },
        insteadId: "perfume-50",
      },
      {
        text: "¿Tienes bloqueador?",
        wants: { missing: "bloqueador" },
        insteadId: "labial",
      },
    ],
    points: [
      {
        title: "Tamaños y tonos sin confusión",
        text: "Los 50 ml y los 100 ml son variantes del mismo perfume, cada una con su precio y su stock. Los tonos de un labial, igual.",
        chat: [
          { from: "customer", text: "¿Cuánto el Jazmín grande?" },
          {
            from: "assistant",
            text: "El de 100 ml está a S/ 179.00. También lo tengo de 50 ml, a S/ 119.00.",
          },
        ],
      },
      {
        title: "Tus promociones, bien calculadas",
        text: "Crea un 3x2, un pack o un porcentaje con sus fechas. El asistente lo ofrece, el pedido lo descuenta y nadie inventa otro descuento.",
        chat: [
          { from: "customer", text: "Quiero 3 labiales Terracota" },
          {
            from: "assistant",
            text: "Con el 3x2 pagas dos: S/ 70.00. ¿Te los envío?",
          },
        ],
      },
      {
        title: "Vuelve a escribir a quien dejó de comprar",
        text: "Desde el plan Crece, un recordatorio sale solo cuando un cliente lleva días sin comprar ni escribirte. Tú eliges cuántos.",
        chat: [
          {
            from: "assistant",
            text: "Hola, Lucía. ¿Ya se te acaba tu perfume Jazmín? Te separo otro.",
          },
          { from: "customer", text: "Sí, el de 50 ml porfa" },
        ],
      },
    ],
    limits: [
      "No da consejos médicos ni sobre alergias. Esas preguntas pasan a tu equipo, salvo que ya las hayas respondido en tu información.",
      "No lleva lotes ni fechas de vencimiento.",
    ],
  },
  {
    slug: "mascotas",
    name: "tiendas de mascotas",
    title: "Vende alimento y accesorios para mascotas por WhatsApp",
    lead: "Te piden “el de 15 kilos, el de siempre”. El asistente responde con el precio y el stock de cada presentación, y suma el envío de su zona.",
    shopName: "Huellitas",
    ticketSoles: 190,
    rows: [
      {
        id: "perro-3",
        productId: "perro",
        name: "Alimento para perro adulto de 3 kg",
        priceCents: 48_00,
        stock: 14,
      },
      {
        id: "perro-15",
        productId: "perro",
        name: "Alimento para perro adulto de 15 kg",
        priceCents: 189_00,
        stock: 4,
      },
      {
        id: "arena",
        productId: "arena",
        name: "Arena para gato de 10 kg",
        priceCents: 42_00,
        stock: 9,
      },
    ],
    promotion: {
      rule: { kind: "percent", units: 2, percent: 10 },
      productId: "perro",
    },
    questions: [
      {
        text: "¿Tienes el alimento de 15 kilos?",
        wants: { rowId: "perro-15", units: 1 },
        insteadId: "perro-3",
      },
      {
        text: "Mándame 2 bolsas de 15 kilos",
        wants: { rowId: "perro-15", units: 2 },
        insteadId: "perro-3",
      },
      {
        text: "¿Venden collares?",
        wants: { missing: "collares" },
        insteadId: "arena",
      },
    ],
    points: [
      {
        title: "Cada presentación, con su precio",
        text: "La bolsa de 3 kg y la de 15 kg son variantes del mismo producto. El asistente no las confunde ni ofrece una que se acabó.",
        chat: [
          { from: "customer", text: "El de 15 kilos, el de siempre" },
          {
            from: "assistant",
            text: "Tengo el de perro adulto de 15 kg, a S/ 189.00. ¿Te mando uno?",
          },
        ],
      },
      {
        title: "El envío según el distrito",
        text: "Defines tus zonas y cuánto cobras en cada una. El asistente suma el envío al total antes de que el cliente confirme.",
        chat: [
          { from: "customer", text: "Estoy en Surco, ¿cuánto sale?" },
          {
            from: "assistant",
            text: "El envío a Surco cuesta S/ 10.00. Con la bolsa son S/ 199.00. ¿Lo confirmo?",
          },
        ],
      },
      {
        title: "Recuérdales que ya les toca",
        text: "Desde el plan Crece, puedes escribir a los clientes que llevan un mes sin comprar ni escribirte, con un mensaje aprobado por Meta.",
        chat: [
          {
            from: "assistant",
            text: "Hola, Marco. ¿Ya toca otra bolsa de 15 kg para tu perro?",
          },
          { from: "customer", text: "Justo se acabó, mándame una" },
        ],
      },
    ],
    limits: [
      "Vende unidades enteras. Para vender a granel, crea una variante por cantidad, como 1 kg o 5 kg.",
      "No reserva citas de baño ni de veterinaria. Atiende la consulta y le pasa el chat a tu equipo.",
    ],
  },
  {
    slug: "electronica",
    name: "electrónica y electrodomésticos",
    title: "Vende celulares y televisores sin cotizar a mano",
    lead: "Modelo, capacidad y color cambian el precio. El asistente da el correcto, dice si hay stock y envía el link de pago.",
    shopName: "Punto Digital",
    ticketSoles: 250,
    rows: [
      {
        id: "cel-128",
        productId: "celular",
        name: "Celular Nova 5 de 128 GB",
        priceCents: 899_00,
        stock: 5,
      },
      {
        id: "cel-256",
        productId: "celular",
        name: "Celular Nova 5 de 256 GB",
        priceCents: 1_099_00,
        stock: 1,
      },
      {
        id: "tv",
        productId: "tv",
        name: "Televisor 4K de 55 pulgadas",
        priceCents: 1_599_00,
        stock: 3,
      },
    ],
    promotion: {
      rule: { kind: "percent", units: 1, percent: 5 },
      productId: "tv",
    },
    questions: [
      {
        text: "¿Precio del celular de 128?",
        wants: { rowId: "cel-128", units: 1 },
        insteadId: "cel-256",
      },
      {
        text: "¿Y el televisor de 55?",
        wants: { rowId: "tv", units: 1 },
        insteadId: "cel-128",
      },
      {
        text: "¿Tienen tablets?",
        wants: { missing: "tablets" },
        insteadId: "cel-128",
      },
    ],
    points: [
      {
        title: "Encuentra el modelo aunque lo escriban mal",
        text: "Busca por nombre, marca, modelo y capacidad, sin fijarse en tildes ni plurales. Si hay varios parecidos, pregunta cuál.",
        chat: [
          { from: "customer", text: "presio del selular nova" },
          {
            from: "assistant",
            text: "El Nova 5 de 128 GB está a S/ 899.00 y el de 256 GB, a S/ 1,099.00. ¿Cuál prefieres?",
          },
        ],
      },
      {
        title: "Stock por almacén",
        text: "Lleva lo que hay en cada local o depósito y elige de cuál vende el asistente. Cada pedido separa sus unidades.",
        chat: [
          { from: "customer", text: "¿Tienen el televisor de 55?" },
          {
            from: "assistant",
            text: "Sí, me quedan 3, a S/ 1,599.00. ¿Te separo uno?",
          },
        ],
      },
      {
        title: "Crédito Cálidda en el mismo chat",
        text: "Si ya vendes con Cálidda, el asistente pide el DNI y le dice al cliente si califica y cuál es su línea.",
        chat: [
          { from: "customer", text: "¿Puedo pagarlo con Cálidda?" },
          {
            from: "assistant",
            text: "Sí. Mándame tu DNI y veo si calificas y cuál es tu línea.",
          },
        ],
      },
    ],
    limits: [
      "No registra IMEI ni números de serie.",
      "No tramita garantías. Explica tu política y le pasa el caso a tu equipo.",
    ],
  },
];

export const shopPath = ({ slug }: Pick<ShopType, "slug">) => `/para/${slug}`;

/** The type's name as a link of its own. */
export function shopLabel({ name }: ShopType) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}
