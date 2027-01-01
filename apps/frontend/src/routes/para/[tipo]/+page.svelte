<script lang="ts">
import {
  Actions,
  Copy,
  Heading,
  Lead,
  Pair,
  Section,
} from "@risinghq/ui/svelte/section";
import Closing from "#lib/components/marketing/closing.svelte";
import HelpStarting from "#lib/components/marketing/help-starting.svelte";
import MissedSales from "#lib/components/marketing/missed-sales.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import ShopList from "#lib/components/marketing/shop-list.svelte";
import ShopPoints from "#lib/components/marketing/shop-points.svelte";
import Site from "#lib/components/marketing/site.svelte";
import StartLinks from "#lib/components/marketing/start-links.svelte";
import TryCatalog from "#lib/components/marketing/try-catalog.svelte";
import { shopPath } from "#lib/marketing/shop-types.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const shop = $derived(data.shop);
</script>

<PageHead title={shop.title} description={shop.lead} path={shopPath(shop)} />

<Site user={data.user}>
	<Section>
		<Pair style="--pair-start: 5; --pair-end: 6; align-items: start">
			<Copy>
				<Heading level={1}>{shop.title}</Heading>
				<Lead>{shop.lead}</Lead>
				<Actions><StartLinks /></Actions>
			</Copy>
			{#key shop.slug}<TryCatalog {shop} />{/key}
		</Pair>
	</Section>

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>Lo que resuelve en tu tienda</Heading>
		</Copy>
		<ShopPoints points={shop.points} />
	</Section>

	<Section>
		<Copy>
			<Heading level={2} size="item">Lo que no hace</Heading>
			<ul>
				{#each shop.limits as limit (limit)}
					<li>{limit}</li>
				{/each}
			</ul>
		</Copy>
	</Section>

	{#key shop.slug}<MissedSales ticketSoles={shop.ticketSoles} />{/key}

	<HelpStarting />

	<Section>
		<Copy style="margin-block-end: var(--space-10)">
			<Heading level={2}>¿Vendes otra cosa?</Heading>
		</Copy>
		<ShopList except={shop.slug} />
	</Section>

	<Closing title="Pruébalo con tu propio catálogo" />
</Site>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block-end: 1px solid var(--border);
		list-style: none;
	}

	li {
		padding-block: var(--space-3);
		border-block-start: 1px solid var(--border);
		color: var(--fg-muted);
		text-wrap: pretty;
	}
</style>
