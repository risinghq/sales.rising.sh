<script lang="ts">
import type { StockLocation } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";

type Props = { locations: StockLocation[]; canAdd: boolean };

let { locations, canAdd }: Props = $props();

const formId = $props.id();

let isOpen = $state(false);
let isSaving = $state(false);
let name = $state("");
let nameError = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  name = "";
  nameError = undefined;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  nameError = name.trim() ? undefined : "Escribe un nombre";
  if (nameError) return;

  isSaving = true;
  try {
    await fetchApi("/api/stock/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    await invalidateAll();
    toast.success("Ubicación creada");
    isOpen = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      nameError = "Ya existe una ubicación con ese nombre";
    else toast.error("No se pudo crear la ubicación");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Ubicaciones">
	<p>{locations.map((location) => location.name).join(", ") || "Se crea una con el primer movimiento."}</p>

	{#if canAdd}
		<Dialog
			open={isOpen}
			onOpenChange={show}
			trigger="Agregar ubicación"
			title="Nueva ubicación"
			description="Un almacén o una tienda donde guardas mercadería."
			closeOnOutsidePress={false}
		>
			<form id={formId} onsubmit={save} novalidate>
				<TextField label="Nombre" bind:value={name} autocomplete="off" placeholder="Ej. Tienda Miraflores" error={nameError} />
			</form>

			{#snippet actions()}
				<DialogClose>Cancelar</DialogClose>
				<Button type="submit" form={formId} variant="primary" pending={isSaving}>Crear</Button>
			{/snippet}
		</Dialog>
	{/if}
</RecordSection>

<style>
	p {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}
</style>
