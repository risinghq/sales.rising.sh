<script lang="ts">
import {
  Actions,
  Copy,
  Heading,
  Lead,
  Section,
} from "@risinghq/ui/svelte/section";
import Abilities from "#lib/components/marketing/abilities.svelte";
import Closing from "#lib/components/marketing/closing.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import PanelTour from "#lib/components/marketing/panel-tour.svelte";
import PlanPrices from "#lib/components/marketing/plan-prices.svelte";
import SaleDemo from "#lib/components/marketing/sale-demo.svelte";
import ShopList from "#lib/components/marketing/shop-list.svelte";
import Site from "#lib/components/marketing/site.svelte";
import StartLinks from "#lib/components/marketing/start-links.svelte";
import StartSteps from "#lib/components/marketing/start-steps.svelte";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<PageHead
	title="Vende por WhatsApp con un asistente"
	description="VendeYa atiende el WhatsApp de tu tienda: responde con el precio y el stock reales de tu catálogo, toma pedidos y cobra con link de pago. 14 días gratis."
	path="/"
/>

<Site user={data.user}>
	<div class="hero">
		<div class="ui-page">
			<Copy align="center">
				<Heading level={1}>Vende por WhatsApp sin vivir pegado al celular</Heading>
				<Lead>
					Un asistente atiende a tus clientes con el precio y el stock reales de tu
					catálogo, toma el pedido y cobra con un link de pago. Tú solo entregas.
				</Lead>
				<Actions><StartLinks /></Actions>
				<p>14 días gratis, sin tarjeta.</p>
			</Copy>
			<SaleDemo />
		</div>
	</div>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Atiende como tú, con tu catálogo en la mano</Heading>
			<Lead>
				Los precios y el stock salen de tu catálogo, no de la imaginación del
				modelo.
			</Lead>
		</Copy>
		<Abilities />
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Y tú lo ves todo en un panel</Heading>
			<Lead>
				Lee cada chat mientras ocurre y entra cuando quieras. En la computadora o
				en el celular.
			</Lead>
		</Copy>
		<PanelTour />
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>¿Qué vendes?</Heading>
			<Lead>
				Abre un ejemplo, cámbiale el precio o el stock y mira qué responde el
				asistente.
			</Lead>
		</Copy>
		<ShopList />
		<p class="fit">
			Funciona con productos de precio definido. Si cotizas a medida o atiendes con
			cita, el asistente responde lo primero y la venta la cierras tú.
		</p>
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Empieza hoy mismo</Heading>
		</Copy>
		<StartSteps />
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Un precio al mes, en soles</Heading>
		</Copy>
		<PlanPrices />
		<p class="fit">Más IGV. <a href="/precios">Compara los planes</a></p>
	</Section>

	<Closing title="Pon a vender tu WhatsApp" />
</Site>

<style>
	p {
		color: var(--fg-muted);
	}

	.hero {
		background: var(--shell-ground);

		& > div {
			display: grid;
			gap: var(--space-12);
			padding-block: clamp(var(--space-12), 8vw, var(--space-24)) var(--space-12);
		}
	}

	.fit {
		max-width: 60ch;
		margin-block-start: var(--space-6);
		text-wrap: pretty;
	}

	a {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
