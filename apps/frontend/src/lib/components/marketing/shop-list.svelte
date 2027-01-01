<script lang="ts">
import { SHOP_TYPES, shopLabel, shopPath } from "#lib/marketing/shop-types.js";
import { formatCents } from "#lib/utils/money.js";

/** The page the reader is on, which needs no link to itself. */
let { except }: { except?: string } = $props();

const shops = $derived(SHOP_TYPES.filter(({ slug }) => slug !== except));
</script>

<!-- Each kind of shop, with one of the products its page tries. -->
<ul>
	{#each shops as shop (shop.slug)}
		<li>
			<a href={shopPath(shop)}>
				<strong>{shopLabel(shop)}</strong>
				<span class="product">{shop.rows[0]!.name}</span>
				<span class="price">S/&nbsp;{formatCents(shop.rows[0]!.priceCents)}</span>
				<span class="arrow" aria-hidden="true">→</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block-end: 1px solid var(--border);
		list-style: none;
	}

	li {
		border-block-start: 1px solid var(--border);
	}

	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto 1.5rem;
		align-items: baseline;
		gap: var(--space-1) var(--space-4);
		padding-block: var(--space-5);
		color: var(--fg);

		&:hover {
			background: var(--surface-hover);
		}

		&:hover .arrow {
			color: var(--accent);
			transform: translateX(0.25rem);
		}

		&:focus-visible {
			outline: 2px solid var(--focus);
			outline-offset: -2px;
		}
	}

	strong {
		font-size: var(--text-xl);
		hyphens: auto;
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.product,
	.arrow {
		color: var(--fg-muted);
	}

	.product {
		grid-row: 2;
	}

	.price {
		font-variant-numeric: tabular-nums;
	}

	.arrow {
		text-align: end;
		transition: transform 150ms ease-out;
	}

	@media (min-width: 48rem) {
		a {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 8rem 1.5rem;
		}

		.product {
			grid-row: auto;
		}

		.price {
			text-align: end;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.arrow {
			transition: none;
		}
	}
</style>
