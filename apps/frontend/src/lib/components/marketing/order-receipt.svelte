<script lang="ts">
import type { DemoSale } from "#lib/marketing/sample-shop.js";
import { formatCents } from "#lib/utils/money.js";

let { order }: { order: DemoSale } = $props();

const soles = (cents: number) => `S/\u00a0${formatCents(cents)}`;
</script>

<!-- What the customer bought, line by line, as the shop reads it. -->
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
	<div><dt>Pago</dt><dd class:paid={order.isPaid}>{order.isPaid ? "Pagado" : "Por cobrar"}</dd></div>
</dl>

<style>
	dl {
		display: grid;
		gap: 0.375rem;
		margin: 0;
		font-variant-numeric: tabular-nums;
	}

	div {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
	}

	dt {
		min-width: 0;
		color: #5c5c63;
		overflow-wrap: anywhere;
	}

	dd {
		flex: none;
		margin: 0;
	}

	.paid {
		padding-inline: 0.5rem;
		border-radius: 0.375rem;
		background: #dcf3e4;
		color: #14603a;
		font-weight: 500;
	}

	.total {
		padding-block-start: 0.5rem;
		border-block-start: 1px solid rgb(0 0 0 / 9%);
		font-size: 1.0625rem;
		font-weight: 600;

		& dt {
			color: inherit;
		}
	}
</style>
