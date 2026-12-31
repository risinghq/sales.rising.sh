<script lang="ts">
import { SHOP_TYPES, shopLabel, shopPath } from "#lib/marketing/shop-types.js";

/** The page the reader is on, which needs no link to itself. */
let { except }: { except?: string } = $props();

const others = $derived(SHOP_TYPES.filter(({ slug }) => slug !== except));
</script>

<ul>
	{#each others as shop (shop.slug)}
		<li><a href={shopPath(shop)}>{shopLabel(shop)}</a></li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: inline-block;
		padding-block: var(--space-2);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
