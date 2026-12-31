<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Input } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import type { DraftLine } from "#lib/utils/order-draft.js";

let { lines = $bindable() }: { lines: DraftLine[] } = $props();

function remove(line: DraftLine) {
  lines = lines.filter(({ variantId }) => variantId !== line.variantId);
}
</script>

<ul>
	{#each lines as line (line.variantId)}
		<li>
			<div class="name">
				{line.label}
				<small>{line.sku} · {line.available} disponibles</small>
			</div>
			<div class="quantity">
				<NumberField aria-label="Cantidad de {line.label}" bind:value={line.quantity} min={1} />
			</div>
			<label class="price">
				S/ <Input aria-label="Precio de {line.label} en soles" inputmode="decimal" autocomplete="off" bind:value={line.price} />
			</label>
			<Button size="sm" variant="ghost" aria-label="Quitar {line.label}" onclick={() => remove(line)}>Quitar</Button>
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
		grid-column: 1 / -1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.price {
		display: flex;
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

	@media (min-width: 48rem) {
		li {
			grid-template-columns: minmax(0, 1fr) auto 8rem auto;
		}

		.name {
			grid-column: auto;
		}
	}
</style>
