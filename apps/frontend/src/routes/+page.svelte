<script lang="ts">
import {
  CallToAction,
  Features,
  Hero,
  Steps,
} from "@risinghq/ui/svelte/blocks";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Copy, Heading, Pair, Section } from "@risinghq/ui/svelte/section";
import Contact from "#lib/components/marketing/contact.svelte";
import SaleDemo from "#lib/components/marketing/sale-demo.svelte";
import Site from "#lib/components/marketing/site.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const steps = [
  {
    title: "Carga tu catálogo",
    text: "Sube un Excel o CSV. Al empezar, una bienvenida te pregunta qué vendes y arma los formularios de tus productos.",
  },
  {
    title: "El asistente atiende",
    text: "Responde con el precio y el stock reales, mira las fotos que le mandan, entiende notas de voz y toma el pedido.",
  },
  {
    title: "Cobra y entrega",
    text: "El cliente paga con un link TAYPI: Yape, Plin o tarjeta. El pago queda registrado en el pedido.",
  },
];

const included = [
  "Campañas y recordatorios automáticos: carritos abandonados y clientes inactivos",
  "Mensajes y comentarios de Instagram",
  "Sincronización con Shopify",
  "Ventas por anuncio de Meta",
  "App instalable en el celular",
];
</script>

<PageTitle title="Vende por WhatsApp con un asistente" />
<svelte:head>
	<meta
		name="description"
		content="VendeYa atiende el WhatsApp de tu tienda: responde con el precio y el stock reales de tu catálogo, toma pedidos y cobra con link de pago. 14 días gratis."
	/>
	<meta property="og:title" content="VendeYa — Vende por WhatsApp con un asistente" />
	<meta
		property="og:description"
		content="Un asistente responde a tus clientes con el precio y el stock reales de tu catálogo, toma el pedido y cobra con un link de pago."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://sales.rising.sh/" />
	<meta property="og:image" content="https://sales.rising.sh/landing/og.png" />
	<meta property="og:locale" content="es_PE" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{#snippet picture(name: string, alt: string)}
	<img src="/landing/{name}.webp" {alt} width="1600" height="1000" decoding="async" />
{/snippet}

{#snippet demo()}<SaleDemo />{/snippet}

{#snippet conversation()}
	{@render picture(
		"conversacion",
		"Una conversación en el panel de VendeYa: el asistente separa el pedido, envía el link de pago y avisa que recibió el dinero.",
	)}
{/snippet}

{#snippet orders()}
	{@render picture(
		"pedidos",
		"La página Pedidos del panel: cada pedido con su cliente, su estado y su pago.",
	)}
{/snippet}

{#snippet catalog()}
	{@render picture(
		"catalogo",
		"La página Catálogo del panel: cada producto con su foto, su categoría, su marca y su estado.",
	)}
{/snippet}

{#snippet startOrCompare()}
	<LinkButton href="/registro" variant="primary" size="lg">Crear cuenta gratis</LinkButton>
	<LinkButton href="/precios" size="lg">Ver precios</LinkButton>
{/snippet}

{#snippet closing()}
	Los planes van desde S/ 99 al mes más IGV. ¿Dudas? Escríbenos por <Contact />.
{/snippet}

<Site user={data.user}>
	<Hero
		eyebrow="14 días gratis, sin tarjeta"
		title="Vende por WhatsApp sin vivir pegado al celular"
		lead="Un asistente atiende a tus clientes con el precio y el stock reales de tu catálogo, toma el pedido y cobra con un link de pago. Tú solo entregas."
		actions={startOrCompare}
		layout="split"
		media={demo}
	/>

	<Steps title="Así funciona" items={steps} />

	<Features
		layout="rows"
		title="Lo que hace el asistente, lo ves en tu panel"
		items={[
			{
				title: "Del mensaje al pedido, sin que intervengas",
				text: "El asistente toma el pedido, reserva el stock y envía el link de pago. En el panel ves qué falta confirmar, cobrar y despachar.",
				media: orders,
			},
			{
				title: "Toma el chat cuando quieras",
				text: "Lees cada conversación mientras ocurre, con las fotos y las notas de voz del cliente. Si algo necesita a una persona, el chat pasa a Por atender con el motivo. Respondes tú y se lo devuelves al asistente después.",
				media: conversation,
			},
			{
				title: "Tu catálogo es la verdad",
				text: "Los precios y el stock salen de tu catálogo, no de la imaginación del modelo. Lo cargas desde un Excel o CSV y el mismo catálogo alimenta pedidos, inventario por almacén y reportes.",
				media: catalog,
			},
		]}
	/>

	<Section>
		<Pair style="align-items: start">
			<Copy>
				<Heading level={2} size="item">Hecho para tiendas de productos</Heading>
				<p>
					Para ecommerce y tiendas virtuales con venta de productos con precio
					definido: ropa, accesorios, perfumería y belleza, electrónica, mascotas
					y similares. Si vendes servicios, cotizas a medida o atiendes con cita
					previa, el asistente puede apoyar en la atención inicial, pero la venta
					la cierras tú.
				</p>
				<p>
					Pedidos, stock por almacén, zonas y tarifas de envío, clientes y
					reportes de ventas ya están incluidos. ¿Vendes electrodomésticos? Para
					ese caso hay una evaluación crediticia Cálidda opcional que el asistente
					corre dentro de la conversación.
				</p>
			</Copy>
			<div>
				<Heading level={3}>También incluye</Heading>
				<ul>
					{#each included as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			</div>
		</Pair>
	</Section>

	<CallToAction
		title="Crea tu cuenta y pruébalo con tu propio catálogo"
		lead={closing}
		actions={startOrCompare}
	/>
</Site>

<style>
	img {
		display: block;
		width: 100%;
		height: auto;
	}

	p {
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	ul {
		margin-block-start: var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	li {
		padding-block: var(--space-3);
		border-block-start: 1px solid var(--border);
		color: var(--fg-muted);
	}
</style>
