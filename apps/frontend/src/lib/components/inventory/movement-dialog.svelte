<script lang="ts">
import type { StockLocation, StockRow } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import {
  movementBody,
  type MovementDraft,
  type MovementProblems,
  movementProblems,
} from "#lib/utils/stock.js";
import MovementFields from "./movement-fields.svelte";

type Props = {
  open: boolean;
  rows: StockRow[];
  locations: StockLocation[];
  /** What the form starts with: the row it was opened from, the location on show. */
  start: Pick<MovementDraft, "variantId" | "locationId">;
};

let { open = $bindable(), rows, locations, start }: Props = $props();

const formId = $props.id();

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
		<MovementFields bind:draft {problems} {rows} {locations} />
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Registrar</Button>
	{/snippet}
</Dialog>
