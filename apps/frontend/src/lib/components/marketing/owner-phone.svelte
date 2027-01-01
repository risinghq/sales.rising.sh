<script lang="ts">
import { Person } from "@risinghq/ui/svelte/avatar";
import { Phone } from "@risinghq/ui/svelte/phone";
import OrderStatus from "#lib/components/orders/order-status.svelte";
import {
  BUYER,
  BUYER_ORDER,
  type DemoSale,
  orderAlert,
} from "#lib/marketing/sample-shop.js";
import { orderLabel } from "#lib/utils/order-status.js";
import OrderNotice from "./order-notice.svelte";
import OrderReceipt from "./order-receipt.svelte";

let { order }: { order: DemoSale | null } = $props();

/** Long enough to read the alert before the order opens over it. */
const READING_MS = 2600;

let isOpen = $state(false);
let root: HTMLDivElement;

/** Paying changes the order; only a new one rings. */
const hasOrder = $derived(order !== null);

$effect(() => {
  if (!hasOrder) return;

  root.scrollIntoView({ block: "nearest", behavior: "smooth" });
  const opening = setTimeout(() => {
    isOpen = true;
  }, READING_MS);

  return () => {
    clearTimeout(opening);
    isOpen = false;
  };
});
</script>

<!-- The owner's phone at night: an order from the chat rings on it, then opens. -->
<div class="owner" bind:this={root}>
	<Phone time="23:47" tone={isOpen ? "dark" : "light"}>
		<div class="lock">
			<p class="clock" aria-hidden="true">23:47</p>
			<div class="notices" aria-live="polite">
				<div class="new" class:is-here={order}>
					<div>
						{#if order}<OrderNotice text={orderAlert(BUYER, BUYER_ORDER, order.total_cents)} />{/if}
					</div>
				</div>
				<OrderNotice text={orderAlert("Rosa Quispe", BUYER_ORDER - 1, 189_90)} time="hace 2 h" />
			</div>
		</div>

		<div class="sheet" class:is-open={isOpen} inert={!isOpen}>
			{#if order}
				<p class="title">Pedido {orderLabel(BUYER_ORDER)}</p>
				<OrderStatus status="pending" />
				<Person name={BUYER} />
				<OrderReceipt {order} />
				<a href="#panel">Ver en el panel</a>
			{/if}
		</div>
	</Phone>
</div>

<style>
	.owner {
		--phone-width: 100%;
		--phone-bg: #161618;
	}

	.lock {
		position: absolute;
		inset: 0;
		display: grid;
		align-content: start;
		gap: 1.5rem;
		padding: calc(var(--phone-top) + 1rem) 0.625rem var(--phone-bottom);
		background:
			linear-gradient(rgb(12 12 16 / 62%), rgb(12 12 16 / 78%)),
			url("/landing/photos/hero.webp") 82% 50% / cover;
	}

	.clock {
		color: #fff;
		font-size: 3.75rem;
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 1;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}

	/* The row grows from nothing, so the older alert makes way for the new one. */
	.new {
		display: grid;
		grid-template-rows: 0fr;

		& > div {
			min-height: 0;
		}

		&.is-here {
			grid-template-rows: 1fr;

			& > div {
				padding-block-end: 0.5rem;
			}
		}
	}

	.sheet {
		position: absolute;
		inset: 0;
		display: grid;
		align-content: start;
		justify-items: start;
		gap: 0.875rem;
		padding: calc(var(--phone-top) + 1rem) 1rem var(--phone-bottom);
		overflow-y: auto;
		background: #fff;
		color: #161618;
		color-scheme: light;
		font-size: 0.8125rem;
		visibility: hidden;
		translate: 0 100%;

		&.is-open {
			visibility: visible;
			translate: 0 0;
		}

		& :global(dl) {
			width: 100%;
		}
	}

	.title {
		font-size: 1.25rem;
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	a {
		width: 100%;
		padding: 0.625rem;
		border-radius: 0.5rem;
		background: #161618;
		color: #fff;
		font-weight: 500;
		text-align: center;

		&:focus-visible {
			outline: 2px solid #2247d8;
			outline-offset: 2px;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.new.is-here {
			transition: grid-template-rows 480ms cubic-bezier(0.2, 0.8, 0.2, 1);

			& > div {
				animation: ring 560ms cubic-bezier(0.2, 0.9, 0.25, 1.15) backwards;
			}
		}

		.sheet {
			transition:
				translate 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
				visibility 520ms;
		}
	}

	@keyframes ring {
		from {
			opacity: 0;
			transform: translateY(-3rem) scale(0.9);
		}
	}
</style>
