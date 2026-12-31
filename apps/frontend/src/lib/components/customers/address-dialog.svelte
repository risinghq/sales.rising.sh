<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { Columns } from "@risinghq/ui/svelte/layout";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import { fetchApi } from "#lib/utils/api.js";

let { customerId }: { customerId: string } = $props();

const formId = $props.id();
const EMPTY = { line: "", district: "", city: "", reference: "" };

let isOpen = $state(false);
let isSaving = $state(false);
let form = $state({ ...EMPTY });
let lineError = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  form = { ...EMPTY };
  lineError = undefined;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  lineError = form.line.trim() ? undefined : "Escribe la dirección";
  if (lineError) return;

  isSaving = true;
  try {
    await fetchApi(`/api/customers/${customerId}/addresses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        line: form.line.trim(),
        district: form.district.trim() || null,
        city: form.city.trim() || null,
        reference: form.reference.trim() || null,
      }),
    });
    await invalidateAll();
    toast.success("Dirección agregada");
    isOpen = false;
  } catch {
    toast.error("No se pudo guardar la dirección");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog open={isOpen} onOpenChange={show} trigger="Agregar dirección" title="Nueva dirección" closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<TextField label="Dirección" bind:value={form.line} autocomplete="off" placeholder="Ej. Av. Arequipa 1234, dpto. 502" error={lineError} />
		<Columns>
			<TextField label="Distrito (opcional)" bind:value={form.district} autocomplete="off" />
			<TextField label="Ciudad (opcional)" bind:value={form.city} autocomplete="off" />
		</Columns>
		<TextField label="Referencia (opcional)" bind:value={form.reference} autocomplete="off" placeholder="Ej. Frente al parque" />
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Agregar</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}
</style>
