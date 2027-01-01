<script lang="ts">
import type { StockLocation, StockRow } from "@vendeya/types";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { Combobox } from "@risinghq/ui/svelte/combobox";
import { TextField } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { Select } from "@risinghq/ui/svelte/select";
import {
  type MovementDraft,
  type MovementProblems,
  type StockChange,
  variantLabel,
} from "#lib/utils/stock.js";

type Props = {
  draft: MovementDraft;
  problems?: MovementProblems;
  rows: StockRow[];
  locations: StockLocation[];
};

let { draft = $bindable(), problems = {}, rows, locations }: Props = $props();

const CHANGES: { value: StockChange; label: string; hint: string }[] = [
  { value: "receive", label: "Entrada", hint: "Llegó mercadería." },
  { value: "add", label: "Sumar", hint: "Contaste más de lo que figura." },
  {
    value: "remove",
    label: "Restar",
    hint: "Contaste menos de lo que figura.",
  },
];

const hint = $derived(
  CHANGES.find(({ value }) => value === draft.change)?.hint,
);
const variantOptions = $derived(
  rows.map((row) => ({
    value: row.variant_id,
    label: `${variantLabel(row)} (${row.sku})`,
  })),
);
const locationOptions = $derived(
  locations.map(({ id, name }) => ({ value: id, label: name })),
);
</script>

<div class="fields">
	<Combobox
		label="Producto"
		options={variantOptions}
		bind:value={draft.variantId}
		placeholder="Nombre o SKU"
		empty="Ningún producto coincide"
		error={problems.variantId}
	/>
	<div>
		<SegmentedControl aria-label="Tipo de movimiento" options={CHANGES} bind:value={draft.change} />
		<p>{hint}</p>
	</div>
	<NumberField label="Cantidad" bind:value={draft.quantity} min={1} error={problems.quantity} />
	{#if locations.length > 1}
		<Select
			label="Ubicación"
			options={locationOptions}
			bind:value={draft.locationId}
			placeholder="Elige la ubicación"
			error={problems.locationId}
		/>
	{/if}
	<TextField label="Nota (opcional)" bind:value={draft.note} autocomplete="off" placeholder="Ej. Factura 001-2345" />
</div>

<style>
	.fields {
		display: grid;
		gap: var(--space-4);
	}

	p {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
