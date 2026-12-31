<script lang="ts">
import { SHOP_TYPES, shopLabel, shopPath } from "#lib/marketing/shop-types.js";
import PriceSign from "./price-sign.svelte";

const PAINTS = ["orange", "teal", "yellow", "red"] as const;

/** The page the reader is on, which needs no sign to itself. */
let { except }: { except?: string } = $props();

const signs = $derived(
  SHOP_TYPES.map((shop, i) => ({
    slug: shop.slug,
    href: shopPath(shop),
    trade: shopLabel(shop),
    product: shop.rows[0]!.name,
    priceCents: shop.rows[0]!.priceCents,
    paint: PAINTS[i % PAINTS.length]!,
  })).filter(({ slug }) => slug !== except),
);
</script>

<ul>
	{#each signs as { slug, ...sign } (slug)}<li><PriceSign {...sign} /></li>{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(9rem, 21%)), 1fr));
		gap: clamp(var(--space-3), 1.6vw, var(--space-5));
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
	}
</style>
