<script lang="ts">
import { FAQ, Pricing } from "@risinghq/ui/svelte/blocks";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Comparison } from "@risinghq/ui/svelte/comparison";
import { Copy, Heading, Lead, Section } from "@risinghq/ui/svelte/section";
import Closing from "#lib/components/marketing/closing.svelte";
import MessageCosts from "#lib/components/marketing/message-costs.svelte";
import MissedSales from "#lib/components/marketing/missed-sales.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import Site from "#lib/components/marketing/site.svelte";
import TrialSteps from "#lib/components/marketing/trial-steps.svelte";
import { monthlyReplies, PLANS } from "#lib/marketing/plans.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const plans = PLANS.map((plan) => ({
  ...plan,
  period: "al mes + IGV",
  action: plan.featured ? startFeatured : start,
}));

const comparison = [
  {
    title: "Tu operación",
    rows: [
      {
        label: "Respuestas del asistente al mes",
        cells: [
          monthlyReplies("emprende"),
          monthlyReplies("crece"),
          monthlyReplies("escala"),
        ],
      },
      { label: "Números de WhatsApp", cells: ["1", "3", "Ilimitados"] },
      { label: "Productos", cells: ["300", "Ilimitados", "Ilimitados"] },
      { label: "Usuarios del equipo", cells: ["2", "6", "Ilimitados"] },
    ],
  },
  {
    title: "Vender y cobrar",
    rows: [
      { label: "Asistente que toma pedidos", cells: true },
      { label: "Entiende fotos y notas de voz", cells: true },
      { label: "Links de pago TAYPI", cells: true },
      { label: "Pedidos, envíos y stock por almacén", cells: true },
      { label: "Catálogo desde Excel o CSV", cells: true },
    ],
  },
  {
    title: "Crecer",
    rows: [
      { label: "Reportes de ventas", cells: [false, true, true] },
      { label: "Campañas y recordatorios", cells: [false, true, true] },
      {
        label: "Mensajes y comentarios de Instagram",
        cells: [false, true, true],
      },
      { label: "Sincronización con Shopify", cells: [false, false, true] },
      { label: "Ventas por anuncio de Meta", cells: [false, false, true] },
      { label: "Soporte prioritario", cells: [false, false, true] },
    ],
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
    question: "¿La inteligencia artificial se paga aparte?",
    answer:
      "No. Está incluida en el plan y no tienes que abrir ninguna otra cuenta. Las pruebas que haces en el simulador no gastan tus respuestas.",
  },
  {
    question: "¿Qué pasa si se acaban mis respuestas del mes?",
    answer:
      "Los chats pasan a tu equipo, que puede seguir atendiendo sin límite. El panel te avisa cuando has usado el 80 %. Las respuestas se renuevan el primer día de cada mes, o antes si subes de plan.",
  },
  {
    question: "¿Puedo usar mi número de WhatsApp actual?",
    answer:
      "Sí. Si ya lo usas en WhatsApp Business, lo conectas desde el panel y lo conservas en tu celular con tus chats.",
  },
  {
    question: "¿Puedo cancelar cuando quiera?",
    answer:
      "Sí. Es un servicio mensual sin permanencia: cancelas y dejas de pagar desde el siguiente ciclo.",
  },
];
</script>

<PageHead
	title="Precios"
	description="Precios de VendeYa en soles: Emprende S/ 99, Crece S/ 249 y Escala S/ 599 al mes más IGV. 14 días gratis, sin tarjeta."
	path="/precios"
/>

{#snippet start()}
	<LinkButton href="/registro">Crear cuenta gratis</LinkButton>
{/snippet}

{#snippet startFeatured()}
	<LinkButton href="/registro" variant="primary">Crear cuenta gratis</LinkButton>
{/snippet}

<Site user={data.user}>
	<Section>
		<Copy>
			<Heading level={1}>Un precio al mes, en soles</Heading>
			<Lead>Más IGV. Los primeros 14 días son gratis y no pedimos tarjeta.</Lead>
		</Copy>
	</Section>

	<Pricing {plans} />

	<Section><TrialSteps /></Section>

	<MissedSales />

	<Comparison
		title="Compara los planes"
		label="Qué incluye"
		plans={plans.map((plan) => plan.name)}
		groups={comparison}
	/>

	<MessageCosts />

	<FAQ title="Preguntas frecuentes" items={questions} />

	<Closing title="Pon a vender tu WhatsApp" prices={false} />
</Site>
