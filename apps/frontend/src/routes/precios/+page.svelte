<script lang="ts">
import { CallToAction, FAQ, Pricing } from "@risinghq/ui/svelte/blocks";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import { Copy, Heading, Lead, Section } from "@risinghq/ui/svelte/section";
import Contact from "#lib/components/marketing/contact.svelte";
import Site from "#lib/components/marketing/site.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

// The snippets below hold the features that carry a label.
const plans = [
  {
    name: "Emprende",
    price: "S/ 99",
    period: "al mes + IGV",
    description: "Para empezar a vender por WhatsApp.",
    features: [
      "1 número de WhatsApp",
      "Hasta 300 productos",
      "2 usuarios del equipo",
      "Asistente, pedidos y stock",
      "Links de pago TAYPI",
      "Importa tu catálogo desde Excel",
    ],
    action: start,
  },
  {
    name: "Crece",
    price: "S/ 249",
    period: "al mes + IGV",
    description: "Para una tienda que ya vende todos los días.",
    features: [
      "Todo lo de Emprende",
      "Hasta 3 números de WhatsApp",
      "Productos ilimitados",
      "6 usuarios del equipo",
      "Reportes de ventas",
      campaigns,
      instagram,
    ],
    action: startFeatured,
    featured: true,
    badge: "Recomendado",
  },
  {
    name: "Escala",
    price: "S/ 599",
    period: "al mes + IGV",
    description: "Para operar varias tiendas o canales.",
    features: [
      "Todo lo de Crece",
      "Números y usuarios ilimitados",
      shopify,
      adSales,
      "Soporte prioritario",
    ],
    action: start,
  },
];

const questions = [
  {
    question: "¿Cómo funciona la prueba gratis?",
    answer:
      "Tienes 14 días con las funciones del plan que elijas, sin tarjeta. Al terminar, eliges un plan para seguir usándolo.",
  },
  {
    question: "¿Los precios incluyen IGV? ¿Emiten comprobante?",
    answer:
      "Los precios no incluyen IGV. Emitimos factura o boleta por cada pago, según lo que tu negocio necesite.",
  },
  {
    question: "¿Necesito una clave de OpenAI?",
    answer:
      "Sí. Cada tienda conecta su propia clave, así que el uso del modelo lo cobra OpenAI directamente y no VendeYa.",
  },
  {
    question: "¿Puedo usar mi número de WhatsApp actual?",
    answer:
      "Sí. Al crear tu cuenta, el equipo de VendeYa te ayuda a conectar tu número.",
  },
  {
    question: "¿Puedo cancelar cuando quiera?",
    answer:
      "Sí. Es un servicio mensual sin permanencia: cancelas y dejas de pagar desde el siguiente ciclo.",
  },
];
</script>

<PageTitle title="Precios" />
<svelte:head>
	<meta
		name="description"
		content="Precios de VendeYa en soles: Emprende S/ 99, Crece S/ 249 y Escala S/ 599 al mes más IGV. 14 días gratis, sin tarjeta."
	/>
	<meta property="og:title" content="Precios | VendeYa" />
	<meta
		property="og:description"
		content="Planes desde S/ 99 al mes más IGV para vender por WhatsApp con un asistente. 14 días gratis, sin tarjeta."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://sales.rising.sh/precios" />
	<meta property="og:image" content="https://sales.rising.sh/landing/og.png" />
	<meta property="og:locale" content="es_PE" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{#snippet campaigns()}Campañas y recordatorios <Badge>Pronto</Badge>{/snippet}
{#snippet instagram()}Instagram <Badge>Pronto</Badge>{/snippet}
{#snippet shopify()}Sincronización con Shopify <Badge>Pronto</Badge>{/snippet}
{#snippet adSales()}Ventas por anuncio de Meta <Badge>Pronto</Badge>{/snippet}

{#snippet start()}
	<LinkButton href="/registro">Crear cuenta gratis</LinkButton>
{/snippet}

{#snippet startFeatured()}
	<LinkButton href="/registro" variant="primary">Crear cuenta gratis</LinkButton>
{/snippet}

{#snippet startLarge()}
	<LinkButton href="/registro" variant="primary" size="lg">Crear cuenta gratis</LinkButton>
{/snippet}

{#snippet contact()}Escríbenos por <Contact />.{/snippet}

<Site user={data.user}>
	<Section>
		<Copy>
			<Heading level={1}>Precios</Heading>
			<Lead>En soles, por mes, más IGV. Empieza con 14 días gratis, sin tarjeta.</Lead>
		</Copy>
	</Section>

	<Pricing {plans} />

	<div class="ui-page">
		<p>
			Cada tienda conecta su propia clave de OpenAI, así que el uso del modelo lo
			cobra OpenAI y no VendeYa. Los mensajes de WhatsApp los cobra Meta según su
			tarifa.
		</p>
	</div>

	<FAQ title="Preguntas frecuentes" items={questions} />

	<CallToAction title="¿Te queda una duda?" lead={contact} actions={startLarge} />
</Site>

<style>
	p {
		max-width: 48rem;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-wrap: pretty;
	}
</style>
