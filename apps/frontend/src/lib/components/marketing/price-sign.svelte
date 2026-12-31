<script lang="ts">
import { formatCents } from "#lib/utils/money.js";

type Props = {
  href: string;
  /** The kind of shop the sign opens. */
  trade: string;
  product: string;
  priceCents: number;
  paint: "orange" | "teal" | "yellow" | "red";
};

let { href, trade, product, priceCents, paint }: Props = $props();
</script>

<!-- A hand-painted price sign, as a market stall hangs over its goods. -->
<a {href} class={paint}>
	<span class="trade">{trade}</span>
	<span class="product">{product}</span>
	<span class="price">{formatCents(priceCents)}</span>
	<span class="more">Ver cómo atiende <span aria-hidden="true">→</span></span>
</a>

<style>
	a {
		display: flex;
		flex-direction: column;
		padding: clamp(var(--space-4), 1.6vw, var(--space-5));
		border-radius: 0.5rem;
		background: var(--paint);
		box-shadow:
			inset 0 0 0 4px var(--paint),
			inset 0 0 0 6px color-mix(in srgb, var(--letters) 55%, transparent),
			0 1px 2px rgb(35 28 23 / 20%),
			0 10px 20px -12px rgb(35 28 23 / 45%);
		color: var(--letters);
		rotate: var(--lean);
		transition: rotate 160ms ease-out;

		&:hover {
			rotate: 0deg;
		}

		&:focus-visible {
			outline: 3px solid var(--focus);
			outline-offset: 3px;
		}
	}

	.orange {
		--paint: #f2711c;
		--letters: #231c17;
		--lean: -1.2deg;
	}

	.teal {
		--paint: #0b4a47;
		--letters: #fbf7f0;
		--lean: 0.8deg;
	}

	.yellow {
		--paint: #ffc83d;
		--letters: #231c17;
		--lean: -0.6deg;
	}

	.red {
		--paint: #a8281c;
		--letters: #fff6e6;
		--lean: 1.3deg;
	}

	.trade,
	.more {
		font-size: var(--text-sm);
		font-weight: 500;
	}

	.product,
	.price {
		font-family: var(--font-display);
		font-weight: 800;
	}

	.product {
		min-height: 2em;
		overflow-wrap: anywhere;
		margin-block-start: var(--space-4);
		font-size: clamp(1.375rem, 5.6vw, 1.75rem);
		line-height: 1;
		text-wrap: balance;
	}

	.price {
		margin-block: var(--space-3) var(--space-5);
		font-size: clamp(3rem, 5.4vw, 4rem);
		line-height: 0.9;
		white-space: nowrap;
	}

	.more {
		margin-block-start: auto;
	}

	@media (prefers-reduced-motion: reduce) {
		a {
			transition: none;
		}
	}
</style>
