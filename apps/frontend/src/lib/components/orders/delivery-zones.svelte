<script lang="ts">
import type { DeliveryZone } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { Badge } from "@risinghq/ui/svelte/elements";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { centsInput, formatCents, parseCents } from "#lib/utils/money.js";

let { zones }: { zones: DeliveryZone[] } = $props();

const formId = $props.id();

let isOpen = $state(false);
let isSaving = $state(false);
/** The zone being changed, or null for a new one. */
let zone = $state<DeliveryZone | null>(null);
let name = $state("");
let fee = $state("");
let isActive = $state(true);
let nameError = $state<string | undefined>();
let feeError = $state<string | undefined>();

const columns: Column<DeliveryZone>[] = [
  { key: "name", header: "Zona", line: 1, cell: nameCell },
  { key: "fee_cents", header: "Envío", line: 1, align: "end", cell: feeCell },
];

function edit(opened: DeliveryZone | null) {
  zone = opened;
  name = opened?.name ?? "";
  fee = opened ? centsInput(opened.fee_cents) : "";
  isActive = opened?.is_active !== 0;
  nameError = undefined;
  feeError = undefined;
  isOpen = true;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  const feeCents = parseCents(fee);
  nameError = name.trim() ? undefined : "Escribe el nombre de la zona";
  feeError =
    feeCents === null ? "Escribe un monto, por ejemplo 10.00" : undefined;
  if (nameError || feeError) return;

  isSaving = true;
  try {
    await fetchApi(
      zone ? `/api/delivery-zones/${zone.id}` : "/api/delivery-zones",
      {
        method: zone ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          fee_cents: feeCents,
          is_active: isActive,
        }),
      },
    );
    await invalidateAll();
    toast.success(zone ? "Zona guardada" : "Zona agregada");
    isOpen = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      nameError = "Ya tienes una zona con este nombre";
    else toast.error("No se pudo guardar la zona");
  } finally {
    isSaving = false;
  }
}

async function remove({ id }: DeliveryZone): Promise<boolean> {
  try {
    await fetchApi(`/api/delivery-zones/${id}`, { method: "DELETE" });
    await invalidateAll();
    toast.success("Zona eliminada");
    isOpen = false;
    return true;
  } catch {
    toast.error("No se pudo eliminar la zona");
    return false;
  }
}
</script>

<RecordSection title="Zonas de entrega">
	<p>Dónde entregas y cuánto cobras por el envío. Un pedido sin zona se recoge en tienda.</p>

	{#if zones.length > 0}
		<DataTable
			label="Zonas de entrega"
			rows={zones}
			{columns}
			rowKey={(row) => row.id}
			onRowOpen={edit}
			pageSize={25}
			stack
		/>
	{/if}

	<div class="add"><Button onclick={() => edit(null)}>Agregar zona</Button></div>
</RecordSection>

<Dialog bind:open={isOpen} title={zone ? "Editar zona" : "Nueva zona"} closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<TextField label="Nombre" bind:value={name} autocomplete="off" placeholder="Ej. Lima centro" error={nameError} />
		<TextField
			label="Costo de envío (S/)"
			description="Escribe 0 si el envío es gratis."
			bind:value={fee}
			inputmode="decimal"
			autocomplete="off"
			placeholder="10.00"
			error={feeError}
		/>
		{#if zone}
			<Checkbox bind:checked={isActive}>Disponible para pedidos nuevos</Checkbox>
		{/if}
	</form>

	{#snippet actions()}
		{#if zone}
			<ConfirmDialog
				action="Eliminar"
				title="¿Eliminar la zona {zone.name}?"
				description="Ya no se podrá elegir. Los envíos que ya la usan la conservan."
				onconfirm={async () => (zone ? remove(zone) : false)}
			/>
		{/if}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Guardar</Button>
	{/snippet}
</Dialog>

{#snippet nameCell(row: DeliveryZone)}
	{row.name}
	{#if row.is_active === 0}<Badge>Inactiva</Badge>{/if}
{/snippet}

{#snippet feeCell({ fee_cents }: DeliveryZone)}
	{fee_cents === 0 ? "Gratis" : `S/ ${formatCents(fee_cents)}`}
{/snippet}

<style>
	p {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}

	.add {
		margin-block-start: var(--space-3);
	}

	form {
		display: grid;
		gap: var(--space-4);
	}
</style>
