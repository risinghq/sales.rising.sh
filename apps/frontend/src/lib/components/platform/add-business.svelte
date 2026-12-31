<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { goto } from "$app/navigation";
import { auth } from "#lib/state/auth.svelte.js";
import { fetchApi } from "#lib/utils/api.js";

/** The API's limit on the name. */
const MAX_NAME = 80;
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

async function create(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  nameError = name.trim() ? undefined : "Escribe el nombre del negocio";
  if (nameError) return;

  isSaving = true;
  try {
    const { id } = await fetchApi<{ id: string }>("/api/tenants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    await auth.loadTenants();
    // Its home holds the checklist that sets it up.
    await goto(`/dashboard/${id}`);
    toast.success("Negocio creado");
  } catch {
    toast.error("No se pudo crear el negocio");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog
	open={isOpen}
	onOpenChange={show}
	trigger="Crear negocio"
	variant="primary"
	title="Crear negocio"
	description="Empieza sin catálogo, números ni equipo. Entras a él al crearlo."
	closeOnOutsidePress={false}
>
	<form id={formId} onsubmit={create} novalidate>
		<TextField label="Nombre" bind:value={name} maxlength={MAX_NAME} placeholder="Bodega Los Andes" error={nameError} />
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Crear negocio</Button>
	{/snippet}
</Dialog>
