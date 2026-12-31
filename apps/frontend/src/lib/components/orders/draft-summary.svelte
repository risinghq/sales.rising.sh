<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { formatCents } from "#lib/utils/money.js";
import type { DraftTotals } from "#lib/utils/order-draft.js";

type Props = {
  totals: DraftTotals;
  /** What stops the order, once someone tried to register it. */
  problems: string[];
  isSaving: boolean;
  onsubmit: () => void;
};

let { totals, problems, isSaving, onsubmit }: Props = $props();

function money(cents: number | null) {
  return cents === null ? "–" : `S/ ${formatCents(cents)}`;
}
</script>

<div class="summary">
	<RecordSection title="Resumen">
		<dl>
			<dt>Subtotal</dt>
			<dd>{money(totals.subtotal)}</dd>
			{#if totals.discount > 0}
				<dt>Promociones</dt>
				<dd>−S/ {formatCents(totals.discount)}</dd>
			{/if}
			<dt>Envío</dt>
			<dd>{money(totals.fee)}</dd>
			<dt class="total">Total</dt>
			<dd class="total">{money(totals.total)}</dd>
		</dl>
		<div role="alert">
			{#if problems.length > 0}
				<p>Falta para registrarlo:</p>
				<ul>
					{#each problems as problem (problem)}<li>{problem}</li>{/each}
				</ul>
			{/if}
		</div>
		<Button variant="primary" size="lg" pending={isSaving} onclick={onsubmit}>Registrar pedido</Button>
	</RecordSection>
</div>

<style>
	.summary {
		position: sticky;
		inset-block-start: calc(var(--topbar-height) + var(--space-6));

		:global([data-slot="button"]) {
			width: 100%;
		}
	}

	dl {
		display: grid;
		grid-template-columns: 1fr auto;
		row-gap: var(--space-2);
		margin-block: 0 var(--space-4);
	}

	dt {
		color: var(--fg-muted);
	}

	dd {
		margin: 0;
		padding-inline-start: var(--space-4);
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.total {
		padding-block-start: var(--space-2);
		border-block-start: 1px solid var(--border);
		color: var(--fg);
		font-weight: var(--weight-medium);
	}

	[role="alert"] {
		color: var(--danger);
		font-size: var(--text-sm);
	}

	ul {
		margin-block: var(--space-1) var(--space-4);
		padding-inline-start: var(--space-4);
		list-style: disc;
	}
</style>
