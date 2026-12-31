<script lang="ts">
import type { StockLocation, StockRow } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { Combobox } from "@risinghq/ui/svelte/combobox";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import {
  movementBody,
  type MovementDraft,
  type MovementProblems,
  movementProblems,
  type StockChange,
  variantLabel,
} from "#lib/utils/stock.js";

type Props = {
  open: boolean;
  rows: StockRow[];
  locations: StockLocation[];
  /** What the form starts with: the row it was opened from, the location on show. */
  start: Pick<MovementDraft, "variantId" | "locationId">;
};

let { open = $bindable(), rows, locations, start }: Props = $props();

const formId = $props.id();

const CHANGES: { value: StockChange; label: string; hint: string }[] = [
  { value: "receive", label: "Entrada", hint: "Llegó mercadería." },
  { value: "add", label: "Sumar", hint: "Contaste más de lo que figura." },
  {
    value: "remove",
    label: "Restar",
    hint: "Contaste menos de lo que figura.",
  },
];

const emptyDraft = (): MovementDraft => ({
  variantId: null,
  locationId: null,
  change: "receive",
  quantity: null,
  note: "",
});

let draft = $state(emptyDraft());
let problems = $state<MovementProblems>({});
let isSaving = $state(false);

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

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = { ...emptyDraft(), ...start };
    problems = {};
  });
});

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  problems = movementProblems(draft, locations);
  if (Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    await fetchApi("/api/stock/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movementBody(draft)),
    });
    await invalidateAll();
    toast.success("Movimiento registrado");
    open = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      problems = { quantity: "No hay tantas unidades libres en esa ubicación" };
    else toast.error("No se pudo registrar el movimiento");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog bind:open title="Registrar movimiento" closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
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
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Registrar</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	p {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
