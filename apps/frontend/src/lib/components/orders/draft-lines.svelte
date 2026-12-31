<script lang="ts">
import type { LineDiscount } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Input } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { formatCents } from "#lib/utils/money.js";
import type { DraftLine } from "#lib/utils/order-draft.js";

type Props = {
  lines: DraftLine[];
  /** What the promotions take off each line, in the same order. */
  discounts: LineDiscount[];
};

let { lines = $bindable(), discounts }: Props = $props();

function remove(line: DraftLine) {
  lines = lines.filter(({ variantId }) => variantId !== line.variantId);
}
</script>

<ul>
	{#each lines as line, i (line.variantId)}
		<li>
			<div class="name">
				{line.label}
				<small>{line.sku} · {line.available} disponibles</small>
				{#if discounts[i]?.promotion}
					<small class="promotion">{discounts[i].promotion}: −S/ {formatCents(discounts[i].cents)}</small>
				{/if}
			</div>
			<div class="quantity">
				<NumberField aria-label="Cantidad de {line.label}" bind:value={line.quantity} min={1} />
			</div>
			<label class="price">
				S/ <Input aria-label="Precio de {line.label} en soles" inputmode="decimal" autocomplete="off" bind:value={line.price} />
			</label>
			<div class="remove">
				<Button size="sm" variant="ghost" aria-label="Quitar {line.label}" onclick={() => remove(line)}>Quitar</Button>
			</div>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		padding-block: var(--space-3);

		& + li {
			border-block-start: 1px solid var(--border);
		}
	}

	.name {
		grid-column: 1 / 3;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.remove {
		grid-area: 1 / 3;
	}

	.price {
		display: flex;
		grid-column: 2 / -1;
		align-items: center;
		gap: var(--space-2);
		max-width: 8rem;
		color: var(--fg-muted);
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.promotion {
		color: var(--success);
	}

	@media (min-width: 48rem) {
		li {
			grid-template-columns: minmax(0, 1fr) auto 8rem auto;
		}

		.name,
		.price {
			grid-column: auto;
		}

		.remove {
			grid-area: auto;
		}
	}
</style>
