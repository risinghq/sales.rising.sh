<script lang="ts">
import type { DemoOrder } from "@vendeya/types";
import { formatCents } from "#lib/utils/money.js";

let { order }: { order: DemoOrder } = $props();

const soles = (cents: number) => `S/\u00a0${formatCents(cents)}`;
</script>

<!-- The other side of the chat: what the shop finds in its panel. -->
<li>
	<p><strong>Esto te llega a ti</strong><span>Pedido nuevo</span></p>
	<dl>
		{#each order.lines as { name, units, total_cents } (name)}
			<div><dt>{units} x {name}</dt><dd>{soles(total_cents)}</dd></div>
		{/each}
		{#if order.discount_cents > 0}
			<div><dt>Promoción</dt><dd>−{soles(order.discount_cents)}</dd></div>
		{/if}
		{#if order.delivery_cents > 0}
			<div><dt>Envío a {order.address}</dt><dd>{soles(order.delivery_cents)}</dd></div>
		{/if}
		<div class="total"><dt>Total</dt><dd>{soles(order.total_cents)}</dd></div>
	</dl>
</li>

<style>
	li {
		margin-block: 0.5rem 0.25rem;
		padding: 0.875rem;
		border-radius: 0.75rem;
		background: #161618;
		color: #fff;
	}

	p,
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	p span {
		color: #8ee0b9;
	}

	dl {
		display: grid;
		gap: 0.375rem;
		margin: 0.75rem 0 0;
		font-variant-numeric: tabular-nums;
	}

	dt {
		min-width: 0;
		color: #c6c6cb;
		overflow-wrap: anywhere;
	}

	dd {
		flex: none;
		margin: 0;
	}

	.total {
		padding-block-start: 0.5rem;
		border-block-start: 1px solid #3b3b40;
		font-size: 1.125rem;
		font-weight: 600;

		& dt {
			color: inherit;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		li {
			animation: land 480ms cubic-bezier(0.2, 0.9, 0.25, 1.1) backwards;
		}
	}

	@keyframes land {
		from {
			opacity: 0;
			transform: translateY(1.5rem) scale(0.94);
		}
	}
</style>
