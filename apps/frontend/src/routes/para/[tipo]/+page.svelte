<script lang="ts">
import { CallToAction, Features, Hero } from "@risinghq/ui/svelte/blocks";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Copy, Heading, Pair, Section } from "@risinghq/ui/svelte/section";
import Contact from "#lib/components/marketing/contact.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import ShopLinks from "#lib/components/marketing/shop-links.svelte";
import Site from "#lib/components/marketing/site.svelte";
import TryCatalog from "#lib/components/marketing/try-catalog.svelte";
import { shopPath } from "#lib/marketing/shop-types.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const shop = $derived(data.shop);
</script>

<PageHead title={shop.title} description={shop.lead} path={shopPath(shop)} />

{#snippet example()}
	{#key shop.slug}<TryCatalog {shop} />{/key}
{/snippet}

{#snippet startOrCompare()}
	<LinkButton href="/registro" variant="primary" size="lg">Crear cuenta gratis</LinkButton>
	<LinkButton href="/precios" size="lg">Ver precios</LinkButton>
{/snippet}

{#snippet closing()}
	Tienes 14 días gratis, sin tarjeta. ¿Dudas? Escríbenos por <Contact />.
{/snippet}

<Site user={data.user}>
	<Hero
		eyebrow="VendeYa para {shop.name}"
		title={shop.title}
		lead={shop.lead}
		actions={startOrCompare}
		layout="split"
		media={example}
	/>

	<Features title="Lo que resuelve en tu tienda" items={shop.points} />

	<Section>
		<Pair style="align-items: start">
			<Copy>
				<Heading level={2} size="item">Lo que no hace</Heading>
				<ul>
					{#each shop.limits as limit (limit)}
						<li>{limit}</li>
					{/each}
				</ul>
			</Copy>
			<Copy>
				<Heading level={2} size="item">¿Vendes otra cosa?</Heading>
				<ShopLinks except={shop.slug} />
			</Copy>
		</Pair>
	</Section>

	<CallToAction title="Pruébalo con tu propio catálogo" lead={closing} actions={startOrCompare} />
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
