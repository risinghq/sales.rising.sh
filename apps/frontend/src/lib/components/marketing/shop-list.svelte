<script lang="ts">
import { SHOP_TYPES, shopLabel, shopPath } from "#lib/marketing/shop-types.js";

/** The page the reader is on, which needs no link to itself. */
let { except }: { except?: string } = $props();

const shops = $derived(SHOP_TYPES.filter(({ slug }) => slug !== except));
</script>

<!-- Each kind of shop, by a picture of what it sells. -->
<ul>
	{#each shops as shop (shop.slug)}
		<li>
			<a href={shopPath(shop)}>
				<img src="/landing/photos/{shop.slug}.webp" alt="" width="640" height="640" loading="lazy" decoding="async" />
				<strong>{shopLabel(shop)} <span aria-hidden="true">→</span></strong>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
		gap: var(--space-6) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: grid;
		gap: var(--space-3);
		color: var(--fg);

		&:hover img {
			transform: scale(1.02);
		}

		&:focus-visible {
			border-radius: var(--radius-lg);
			outline: 2px solid var(--focus);
			outline-offset: 4px;
		}
	}

	img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		border-radius: var(--radius-lg);
		object-fit: cover;
		transition: transform 200ms ease-out;
	}

	strong {
		font-size: var(--text-lg);
		font-weight: 500;
		hyphens: auto;
		line-height: 1.25;
		text-wrap: balance;
	}

	span {
		color: var(--fg-muted);
	}

	/* A last picture alone in its row fills it. */
	@media (max-width: 30rem) {
		li:last-child:nth-child(odd) {
			grid-column: 1 / -1;

			& img {
				aspect-ratio: 16 / 10;
			}
		}
	}

	@media (min-width: 64rem) {
		ul {
			grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		img {
			transition: none;
		}
	}
</style>
