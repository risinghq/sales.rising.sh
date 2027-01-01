<script lang="ts">
import { FAQ } from "@risinghq/ui/svelte/blocks";
import { Copy, Heading, Lead, Section } from "@risinghq/ui/svelte/section";
import Abilities from "#lib/components/marketing/abilities.svelte";
import Closing from "#lib/components/marketing/closing.svelte";
import HelpStarting from "#lib/components/marketing/help-starting.svelte";
import Hero from "#lib/components/marketing/hero.svelte";
import MissedSales from "#lib/components/marketing/missed-sales.svelte";
import NightSale from "#lib/components/marketing/night-sale.svelte";
import OwnProduct from "#lib/components/marketing/own-product.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import PanelDemo from "#lib/components/marketing/panel-demo.svelte";
import PlanPrices from "#lib/components/marketing/plan-prices.svelte";
import ShopList from "#lib/components/marketing/shop-list.svelte";
import Site from "#lib/components/marketing/site.svelte";
import TrialSteps from "#lib/components/marketing/trial-steps.svelte";
import { DOUBTS } from "#lib/marketing/questions.js";
import type { DemoSale } from "#lib/marketing/sample-shop.js";
import type { DemoMessage } from "@vendeya/types";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

/** The sale the visitor makes in the hero. The panel below shows it too. */
let chat = $state.raw<DemoMessage[] | null>(null);
let order = $state.raw<DemoSale | null>(null);
</script>

<PageHead
	title="Vende por WhatsApp con un asistente"
	description="VendeYa atiende el WhatsApp de tu tienda: responde con el precio y el stock reales de tu catálogo, toma pedidos y cobra con link de pago. 14 días gratis."
	path="/"
/>

<Site user={data.user}>
	<div class="ground">
		<div class="ui-page"><Hero bind:chat bind:order /></div>
	</div>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Ahora con algo que vendes tú</Heading>
			<Lead>Escribe un producto y cómpratelo. El asistente lo vende con tu precio.</Lead>
		</Copy>
		<OwnProduct />
	</Section>

	<NightSale />

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Atiende como tu mejor vendedor</Heading>
			<Lead>
				Los precios y el stock salen de tu catálogo. Si no sabe algo, no lo inventa: te
				pasa el chat.
			</Lead>
		</Copy>
		<Abilities />
	</Section>

	<MissedSales />

	<Section id="panel">
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Y tú lo ves todo en un panel</Heading>
			<Lead>
				{#if order}
					El pedido que acabas de hacer ya está aquí, el primero de la lista.
				{:else}
					Este es el de verdad, con una tienda de muestra. Si compras arriba, tu
					pedido aparece aquí.
				{/if}
			</Lead>
		</Copy>
		<PanelDemo {chat} {order} />
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>¿Qué vendes?</Heading>
			<Lead>Abre tu rubro y prueba al asistente con productos como los tuyos.</Lead>
		</Copy>
		<ShopList />
		<p class="fit">
			Funciona con productos de precio definido. Si cotizas a medida o atiendes con
			cita, el asistente responde lo primero y la venta la cierras tú.
		</p>
	</Section>

	<HelpStarting />

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Un precio al mes, en soles</Heading>
		</Copy>
		<PlanPrices />
		<p class="fit">Más IGV. <a href="/precios">Compara los planes</a></p>
		<TrialSteps />
	</Section>

	<FAQ title="Lo que te estás preguntando" items={DOUBTS} />

	<Closing title="La próxima venta puede ser esta noche" />
</Site>

<style>
	.ground {
		background: var(--shell-ground);
	}

	.fit {
		max-width: 60ch;
		margin-block-start: var(--space-6);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	a {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
