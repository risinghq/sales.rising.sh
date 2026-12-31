<script lang="ts">
import type { PaymentMethod } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { Badge } from "@risinghq/ui/svelte/elements";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";

let { methods }: { methods: PaymentMethod[] } = $props();

const formId = $props.id();

let isOpen = $state(false);
let isSaving = $state(false);
/** The method being changed, or null for a new one. */
let method = $state<PaymentMethod | null>(null);
let name = $state("");
let instructions = $state("");
let isActive = $state(true);
let nameError = $state<string | undefined>();

const columns: Column<PaymentMethod>[] = [
  { key: "name", header: "Método", line: 1, cell: nameCell },
  {
    key: "instructions",
    header: "Indicaciones al cliente",
    line: 2,
    cell: instructionsCell,
  },
];

function edit(opened: PaymentMethod | null) {
  method = opened;
  name = opened?.name ?? "";
  instructions = opened?.instructions ?? "";
  isActive = opened?.is_active !== 0;
  nameError = undefined;
  isOpen = true;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  nameError = name.trim() ? undefined : "Escribe el nombre del método";
  if (nameError) return;

  isSaving = true;
  try {
    await fetchApi(
      method ? `/api/payment-methods/${method.id}` : "/api/payment-methods",
      {
        method: method ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          instructions: instructions.trim() || null,
          is_active: isActive,
        }),
      },
    );
    await invalidateAll();
    toast.success(method ? "Método guardado" : "Método agregado");
    isOpen = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      nameError = "Ya tienes un método de pago con este nombre";
    else toast.error("No se pudo guardar el método de pago");
  } finally {
    isSaving = false;
  }
}

async function remove({ id }: PaymentMethod): Promise<boolean> {
  try {
    await fetchApi(`/api/payment-methods/${id}`, { method: "DELETE" });
    await invalidateAll();
    toast.success("Método de pago eliminado");
    isOpen = false;
    return true;
  } catch {
    toast.error("No se pudo eliminar el método de pago");
    return false;
  }
}
</script>

<RecordSection title="Métodos de pago">
	<p>Cómo te pagan tus clientes: Yape, transferencia, contra entrega.</p>

	{#if methods.length > 0}
		<DataTable
			label="Métodos de pago"
			rows={methods}
			{columns}
			rowKey={(row) => row.id}
			onRowOpen={edit}
			pageSize={25}
			stack
		/>
	{/if}

	<div class="add"><Button onclick={() => edit(null)}>Agregar método</Button></div>
</RecordSection>

<Dialog
	bind:open={isOpen}
	title={method ? "Editar método de pago" : "Nuevo método de pago"}
	closeOnOutsidePress={false}
>
	<form id={formId} onsubmit={save} novalidate>
		<TextField label="Nombre" bind:value={name} autocomplete="off" placeholder="Ej. Yape" error={nameError} />
		<TextareaField
			label="Indicaciones"
			description="Es lo que el cliente lee para pagar."
			bind:value={instructions}
			rows={3}
			placeholder="Ej. Yapea al 999 888 777 a nombre de Tienda SAC y envía la captura."
		/>
		{#if method}
			<Checkbox bind:checked={isActive}>Disponible para pagos nuevos</Checkbox>
		{/if}
	</form>

	{#snippet actions()}
		{#if method}
			<ConfirmDialog
				action="Eliminar"
				title="¿Eliminar {method.name}?"
				description="Ya no se podrá elegir. Los pagos registrados lo conservan."
				onconfirm={async () => (method ? remove(method) : false)}
			/>
		{/if}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Guardar</Button>
	{/snippet}
</Dialog>

{#snippet nameCell(row: PaymentMethod)}
	{row.name}
	{#if row.is_active === 0}<Badge>Inactivo</Badge>{/if}
{/snippet}

{#snippet instructionsCell(row: PaymentMethod)}
	<span class="instructions">{row.instructions ?? "Sin indicaciones"}</span>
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

	.instructions {
		display: block;
		overflow: hidden;
		color: var(--fg-muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@container table (width >= 40rem) {
		.instructions {
			width: 28rem;
		}
	}
</style>
