<script lang="ts">
import type { OrderDetail } from "@vendeya/types";
import { formatCents } from "#lib/utils/money.js";

let { order }: { order: OrderDetail } = $props();

const sums = $derived([
  { label: "Subtotal", cents: order.subtotal_cents },
  ...(order.delivery_fee_cents > 0
    ? [{ label: "Envío", cents: order.delivery_fee_cents }]
    : []),
]);
</script>

<ul>
	{#each order.lines as line (line.id)}
		<li>
			<div class="product">
				{line.name}
				<small>{line.sku ? `${line.sku} · ` : ""}{line.quantity} × S/ {formatCents(line.unit_price_cents)}</small>
				{#if line.promotion}
					<small class="promotion">{line.promotion}: −S/ {formatCents(line.discount_cents)}</small>
				{/if}
			</div>
			<span class="money">S/ {formatCents(line.quantity * line.unit_price_cents - line.discount_cents)}</span>
		</li>
	{/each}
</ul>

<dl>
	{#each sums as { label, cents } (label)}
		<div><dt>{label}</dt><dd>S/ {formatCents(cents)}</dd></div>
	{/each}
	<div class="total"><dt>Total</dt><dd>S/ {formatCents(order.total_cents)}</dd></div>
</dl>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-4);
		padding-block: var(--space-2);
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	.product {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}

	.promotion {
		color: var(--success);
	}

	.money,
	dd {
		flex: none;
		margin: 0;
		font-variant-numeric: tabular-nums;
	}

	dl {
		display: grid;
		gap: var(--space-1);
		margin: var(--space-3) 0 0;

		& div {
			display: flex;
			justify-content: space-between;
		}
	}

	dt {
		color: var(--fg-muted);
	}

	.total,
	.total dt {
		color: var(--fg);
		font-weight: var(--weight-medium);
	}
</style>
