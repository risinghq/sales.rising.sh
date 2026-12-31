import type pictures from "./pictures.json";

type Picture = {
  name: keyof typeof pictures;
  /** What the picture shows, for someone who cannot see it. */
  alt: string;
};

type Step = {
  title: string;
  /** `**word**` is a label of the panel, written as the panel writes it. */
  text: string;
  picture?: Picture;
};

export type Guide = {
  slug: string;
  title: string;
  lead: string;
  needs?: string[];
  steps: Step[];
  /** What can go wrong or raise a doubt, and what to do. */
  doubts?: { title: string; text: string }[];
};

type GuideGroup = { title: string; guides: Guide[] };

const START: Guide[] = [
  {
    slug: "conectar-whatsapp",
    title: "Conecta tu WhatsApp",
    lead: "Autoriza tu número en una ventana de Meta. Desde ese momento el asistente responde a quien te escriba.",
    needs: [
      "Ser administrador del negocio en VendeYa.",
      "El Facebook con el que administras tu negocio.",
      "El celular a la mano, si el número ya está en WhatsApp Business.",
    ],
    steps: [
      {
        title: "Elige qué número vas a usar",
        text: "El que ya tienes en WhatsApp Business se queda en tu celular con sus chats. Un número nuevo vive solo en VendeYa y necesita recibir un SMS o una llamada.",
      },
      {
        title: "Abre la ventana de Meta",
        text: "Entra a **Administración**, abre **Números** y presiona **Conectar WhatsApp**. Luego presiona **Continuar con Meta** y entra con tu Facebook.",
        picture: {
          name: "conectar",
          alt: "La página Conecta tu WhatsApp, con los dos tipos de número, los cuatro pasos y el botón Continuar con Meta",
        },
      },
      {
        title: "Elige tu negocio y tu número",
        text: "Si el número está en tu celular, Meta te muestra un código. Escanéalo desde la app de WhatsApp Business.",
      },
      {
        title: "Agrega una tarjeta en Meta",
        text: "Meta da 1,000 respuestas gratis al mes por número. Después las cobra, y sin una tarjeta deja de entregarlas. Se agrega en el Administrador de WhatsApp.",
      },
    ],
    doubts: [
      {
        title: "Uso el WhatsApp personal, no el Business",
        text: "Pasa primero tu número a la app WhatsApp Business. Es gratis y conserva tus chats.",
      },
      {
        title: "Dice que el permiso de Meta venció",
        text: "El permiso dura cinco minutos. Empieza otra vez y termina los pasos de corrido.",
      },
      {
        title: "Dice que el número tiene un PIN propio",
        text: "Desactiva la verificación en dos pasos en el Administrador de WhatsApp. Luego vuelve a **Números** y presiona **Activar**.",
      },
      {
        title: "¿Puedo seguir respondiendo desde mi celular?",
        text: "Sí, con un número de WhatsApp Business. Cuando respondes desde ahí, el asistente te deja esa conversación.",
      },
    ],
  },
  {
    slug: "cargar-catalogo",
    title: "Carga tu catálogo",
    lead: "El asistente solo ofrece lo que está en tu catálogo, con el precio y el stock que tenga ahí.",
    steps: [
      {
        title: "Trae tus productos desde un Excel",
        text: "En **Catálogo**, presiona **Importar** y descarga la plantilla. Va una fila por variante: el polo rojo en talla M es una fila y el rojo en talla L es otra. Solo son obligatorios el producto y el precio.",
        picture: {
          name: "importar",
          alt: "La ventana Importar productos, con el enlace para descargar la plantilla y el espacio para soltar el archivo",
        },
      },
      {
        title: "O crea uno a mano",
        text: "Presiona **Nuevo producto**. En la descripción escribe lo que un cliente preguntaría: material, uso, garantía. El asistente responde con eso.",
        picture: {
          name: "producto",
          alt: "La ventana Nuevo producto, con nombre, categoría, descripción, marca, modelo y estado",
        },
      },
      {
        title: "Agrega sus variantes y fotos",
        text: "Dentro del producto, **Agregar varias** crea de una vez las tallas y colores. Con **Subir fotos** agregas las imágenes, y la primera es la portada.",
      },
      {
        title: "Revisa cómo quedó",
        text: "Un producto **Activo** se ofrece a los clientes. Si uno todavía no está listo, cámbiale el estado.",
        picture: {
          name: "catalogo",
          alt: "La lista del catálogo, con categoría, marca, número de variantes y estado de cada producto",
        },
      },
    ],
    doubts: [
      {
        title: "¿Puedo importar otra vez para cambiar precios?",
        text: "Sí. Una fila con un SKU que ya existe actualiza ese producto. Su stock no cambia: eso se mueve en **Inventario**.",
      },
      {
        title: "Ya vendo en Shopify",
        text: "Al final de **Catálogo**, presiona **Conectar Shopify**. Trae tus productos, precios, stock y fotos.",
      },
    ],
  },
  {
    slug: "preparar-asistente",
    title: "Prepara a tu asistente",
    lead: "Cuéntale cómo atiendes, pruébalo como si fueras un cliente y publícalo cuando te guste.",
    steps: [
      {
        title: "Escribe cómo atiende tu tienda",
        text: "En **Asistente**, usa **Indicaciones** para el trato y el tono. En **Preguntas frecuentes** van tus horarios y tiendas, y en **Políticas**, los cambios y devoluciones.",
        picture: {
          name: "asistente",
          alt: "La página Asistente, con los campos Indicaciones, Preguntas frecuentes y Políticas, y los botones Publicar y Guardar borrador",
        },
      },
      {
        title: "Elige desde dónde vende",
        text: "**Vende desde** es la ubicación cuyo stock ofrece. Mientras no la elijas, el asistente responde preguntas, pero no toma pedidos: los pasa a tu equipo.",
      },
      {
        title: "Guarda un borrador y pruébalo",
        text: "**Guardar borrador** no cambia lo que ven tus clientes. Abre **Probar**, crea una **Nueva simulación** y escríbele lo que te preguntan todos los días.",
      },
      {
        title: "Publica",
        text: "Con **Publicar**, el asistente empieza a atender así a todos. Puedes cambiarlo las veces que quieras.",
      },
    ],
    doubts: [
      {
        title: "Responde algo que no es cierto",
        text: "Busca de dónde lo sacó. Casi siempre es una descripción del catálogo o una indicación que quedó vieja. Corrígela y pruébalo otra vez.",
      },
      {
        title: "¿Qué escribo en las indicaciones?",
        text: "Órdenes cortas y concretas: “Trata al cliente de usted”, “Si pregunta por tallas, ofrece la guía de medidas”. Los precios y el stock no van aquí, porque los lee del catálogo.",
      },
    ],
  },
];

const EVERY_DAY: Guide[] = [
  {
    slug: "responder-un-chat",
    title: "Responde tú un chat",
    lead: "El asistente atiende todo, y tú entras cuando quieras. Mientras respondes, él espera.",
    steps: [
      {
        title: "Mira quién te necesita",
        text: "En **Conversaciones**, abre **Por atender**. Ahí están los clientes que el asistente pasó a una persona, con el motivo en rojo.",
        picture: {
          name: "chat-persona",
          alt: "Una conversación que espera a una persona. Arriba dice el motivo: Pide un descuento por volumen",
        },
      },
      {
        title: "Entra a cualquier otro chat",
        text: "Presiona **Responder yo**. El asistente se detiene en esa conversación y sigue con las demás.",
        picture: {
          name: "chat-asistente",
          alt: "Una conversación que atiende el asistente, con el botón Responder yo al final",
        },
      },
      {
        title: "Devuélvelo cuando termines",
        text: "Con **Devolver al asistente**, él continúa la conversación. Si lo olvidas, vuelve solo cuando nadie escribe en 3 horas.",
      },
    ],
    doubts: [
      {
        title: "No me deja escribirle a un cliente",
        text: "WhatsApp solo permite mensajes libres hasta 24 horas después del último mensaje del cliente. Pasado ese tiempo se usa una plantilla aprobada: mira la guía de campañas.",
      },
    ],
  },
  {
    slug: "pedidos",
    title: "Lleva un pedido hasta la entrega",
    lead: "El asistente crea los pedidos y separa el stock. Tú los aceptas, los preparas y los envías.",
    steps: [
      {
        title: "Empieza por los que esperan",
        text: "En **Pedidos**, las colas dicen qué falta: **Por confirmar**, **Por despachar** y **Por cobrar**.",
        picture: {
          name: "pedidos",
          alt: "La lista de pedidos, con el estado, lo que se debe y el total de cada uno",
        },
      },
      {
        title: "Avanza el pedido con un botón",
        text: "Arriba a la derecha está siempre el paso que sigue: **Aceptar**, **Marcar empacado**, **Marcar enviado** y **Marcar entregado**.",
        picture: {
          name: "pedido",
          alt: "Un pedido confirmado, con su avance, sus productos, sus pagos, la dirección y el botón Marcar empacado",
        },
      },
      {
        title: "Registra una venta de mostrador",
        text: "**Nuevo pedido** sirve para lo que vendes en la tienda o por teléfono. También descuenta el stock.",
      },
    ],
    doubts: [
      {
        title: "El cliente se arrepintió",
        text: "Usa **Cancelar pedido**. Las unidades vuelven al stock. Un pedido cancelado no se puede abrir de nuevo.",
      },
    ],
  },
  {
    slug: "cobrar",
    title: "Cobra un pedido",
    lead: "Registra los pagos que recibes, o envía un enlace que confirma el pago solo.",
    steps: [
      {
        title: "Di cómo te pagan",
        text: "En **Administración**, abre **Entregas y pagos** y agrega tus métodos: Yape, transferencia, contra entrega. En las indicaciones pon tu número o tu cuenta, que es lo que el cliente lee para pagar.",
        picture: {
          name: "cobros",
          alt: "La página Entregas y pagos, con las zonas de entrega, los métodos de pago y los cobros con TAYPI",
        },
      },
      {
        title: "Registra un pago",
        text: "Dentro del pedido, presiona **Registrar pago**. El monto ya trae lo que falta. Cámbialo si es un adelanto.",
        picture: {
          name: "pago",
          alt: "La ventana Registrar pago, con el monto en soles, el método y el número de operación",
        },
      },
      {
        title: "O envía un enlace de pago",
        text: "Con TAYPI conectado, **Crear link de pago TAYPI** te da un enlace para Yape, Plin o la app del banco. El pago se confirma solo en el pedido.",
      },
    ],
    doubts: [
      {
        title: "¿Cómo conecto TAYPI?",
        text: "En **Entregas y pagos**, presiona **Conectar TAYPI** y copia las claves de tu cuenta. Después pega en el panel de TAYPI la dirección de avisos que te mostramos. Sin ella los pagos no se confirman solos.",
      },
      {
        title: "Me mandaron la foto de un Yape",
        text: "Verifica en tu app que el dinero llegó y luego registra el pago. Una captura no confirma nada, y el asistente tampoco la da por pagada.",
      },
    ],
  },
  {
    slug: "stock",
    title: "Mantén tu stock al día",
    lead: "El asistente no ofrece lo que no hay. Por eso cada entrada y cada ajuste se registran.",
    steps: [
      {
        title: "Registra lo que llega",
        text: "En **Inventario**, presiona **Registrar movimiento**. Usa **Entrada** para mercadería nueva, y **Sumar** o **Restar** para corregir un conteo.",
        picture: {
          name: "movimiento",
          alt: "La ventana Registrar movimiento, con el producto, el tipo de movimiento, la cantidad y una nota",
        },
      },
      {
        title: "Separa tus almacenes",
        text: "En **Ubicaciones** agregas cada tienda o almacén. El stock se lleva aparte en cada uno.",
      },
      {
        title: "Revisa qué pasó",
        text: "**Movimientos** guarda cada cambio. Un error se corrige con otro movimiento, así la historia queda completa.",
      },
    ],
    doubts: [
      {
        title: "Tengo unidades, pero el asistente dice que no hay",
        text: "Mira si están separadas en pedidos sin entregar, o si están en una ubicación distinta de la que elegiste en **Vende desde**.",
      },
    ],
  },
];

const GROW: Guide[] = [
  {
    slug: "promociones",
    title: "Crea una promoción",
    lead: "El asistente la ofrece en el chat y cada pedido nuevo la descuenta.",
    steps: [
      {
        title: "Elige el tipo",
        text: "En **Catálogo**, abre **Promociones** y presiona **Nueva promoción**. Puede ser un porcentaje, un pack (2 por S/ 80) o un 3×2.",
        picture: {
          name: "promocion",
          alt: "La ventana Nueva promoción, con el tipo, el descuento, los productos y las fechas",
        },
      },
      {
        title: "Di en qué productos y hasta cuándo",
        text: "Elige **Algunos productos** o **Todo el catálogo**. Las fechas son opcionales: sin ellas empieza hoy y sigue hasta que la quites.",
        picture: {
          name: "promociones",
          alt: "La lista de promociones, con sus productos, sus fechas y si están activas, programadas o terminadas",
        },
      },
    ],
    doubts: [
      {
        title: "¿Se suman dos promociones?",
        text: "No. Cada producto del pedido usa una sola promoción.",
      },
    ],
  },
  {
    slug: "campanas",
    title: "Envía una campaña",
    lead: "Escríbele a muchos clientes a la vez con un mensaje que Meta aprobó.",
    needs: [
      "Un número de WhatsApp conectado.",
      "Una tarjeta en tu cuenta de Meta.",
    ],
    steps: [
      {
        title: "Escribe la plantilla",
        text: "En **Campañas**, crea una **Nueva plantilla**. **Promoción** es para ofertas y **Aviso** es para algo que el cliente espera, como su envío. Meta la revisa antes de que puedas usarla.",
        picture: {
          name: "plantilla",
          alt: "La ventana Nueva plantilla, con el nombre, el tipo, el mensaje y el idioma",
        },
      },
      {
        title: "Elige a quién y cuándo",
        text: "Con la plantilla aprobada, presiona **Nueva campaña**. Elige a los clientes y envíala **Ahora**, o usa **Programar**.",
      },
    ],
    doubts: [
      {
        title: "Un cliente ya no quiere promociones",
        text: "Si responde “baja”, “stop” o “no más mensajes”, deja de recibirlas. No tienes que hacer nada.",
      },
      {
        title: "Meta rechazó mi plantilla",
        text: "Ábrela para ver el motivo. Suele ser un mensaje demasiado general o una oferta marcada como **Aviso**.",
      },
    ],
  },
  {
    slug: "equipo",
    title: "Suma a tu equipo",
    lead: "Cada persona entra con su correo y ve solo lo que su rol permite.",
    steps: [
      {
        title: "Invita con un enlace",
        text: "En **Administración**, abre **Equipo** y presiona **Invitar**. Escribe el correo y elige el rol: debajo verás qué puede hacer y qué no.",
        picture: {
          name: "invitar",
          alt: "La ventana Invitar al equipo, con el correo, el rol y la lista de lo que esa persona puede y no puede hacer",
        },
      },
      {
        title: "Envíale el enlace",
        text: "**Crear enlace** te lo muestra una sola vez. Cópialo y mándaselo. Sirve para una persona y dura 7 días.",
      },
    ],
    doubts: [
      {
        title: "El enlace venció o se perdió",
        text: "Anúlalo en **Invitaciones sin usar** y crea otro.",
      },
    ],
  },
  {
    slug: "plan-y-costos",
    title: "Entiende qué pagas",
    lead: "Son dos cuentas: tu plan de VendeYa, que incluye la IA, y los mensajes que cobra Meta.",
    steps: [
      {
        title: "Tu plan incluye la IA",
        text: "Cada mensaje que el asistente contesta cuenta como una respuesta. En **Administración**, **Configuración** ves cuántas te quedan este mes.",
        picture: {
          name: "plan",
          alt: "El plan Emprende, con las respuestas usadas y las que quedan este mes",
        },
      },
      {
        title: "Meta cobra aparte",
        text: "Cada número tiene 1,000 respuestas gratis al mes. Después, Meta cobra S/ 0.0998 por respuesta y S/ 0.2339 por cada mensaje de promoción. Lo cobra a tu tarjeta, no a través de VendeYa.",
      },
      {
        title: "Los anuncios te ahorran mensajes",
        text: "Si un cliente llega desde un anuncio de Meta que abre WhatsApp, lo que le respondas durante 72 horas es gratis.",
      },
    ],
    doubts: [
      {
        title: "¿Qué pasa si se acaban mis respuestas?",
        text: "El asistente se detiene y los chats pasan a tu equipo. Ningún mensaje se pierde. Escríbenos para cambiar de plan.",
      },
    ],
  },
];

export const GUIDE_GROUPS: GuideGroup[] = [
  { title: "Para empezar", guides: START },
  { title: "Cada día", guides: EVERY_DAY },
  { title: "Para vender más", guides: GROW },
];

/** Every guide, in reading order. */
export const GUIDES = GUIDE_GROUPS.flatMap(({ guides }) => guides);

export const guidePath = ({ slug }: Pick<Guide, "slug">) => `/ayuda/${slug}`;
