<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import { ApiError, fetchApi } from "#lib/utils/api.js";

const formId = $props.id();
const EMPTY = {
  phoneNumberId: "",
  displayPhoneNumber: "",
  label: "",
  wabaId: "",
  accessToken: "",
  appSecret: "",
};
const channels = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "instagram", label: "Instagram" },
];

let isOpen = $state(false);
let isSaving = $state(false);
let channelType = $state<string | null>("whatsapp");
let draft = $state({ ...EMPTY });
let idError = $state<string | undefined>();

const isInstagram = $derived(channelType === "instagram");

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  channelType = "whatsapp";
  draft = { ...EMPTY };
  idError = undefined;
}

/** What the API takes: a field left empty is absent. */
function body() {
  const { wabaId, ...common } = draft;
  const fields = isInstagram ? common : { ...common, wabaId };
  const filled = Object.entries(fields)
    .map(([key, value]) => [key, value.trim()])
    .filter(([, value]) => value !== "");

  return { channelType, ...Object.fromEntries(filled) };
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  idError = draft.phoneNumberId.trim()
    ? undefined
    : "Escribe el id que da Meta";
  if (idError) return;

  isSaving = true;
  try {
    await fetchApi("/api/admin/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body()),
    });
    await invalidateAll();
    toast.success(isInstagram ? "Cuenta agregada" : "Número agregado");
    isOpen = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      idError = "Este id ya está registrado";
    else toast.error("No se pudo agregar");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog
	open={isOpen}
	onOpenChange={show}
	trigger="Agregar número"
	variant="primary"
	title={isInstagram ? "Agregar cuenta de Instagram" : "Agregar número de WhatsApp"}
	description={isInstagram
		? "En Meta, abre Instagram y luego Configuración de la API. Suscribe el webhook a messages y comments."
		: "En Meta, abre WhatsApp y luego Configuración de la API."}
	closeOnOutsidePress={false}
>
	<form id={formId} onsubmit={save} novalidate>
		<Select label="Canal" options={channels} bind:value={channelType} />
		<TextField
			label={isInstagram ? "Id de la cuenta de Instagram" : "Id del número"}
			description={isInstagram ? undefined : "Meta lo llama Phone number ID."}
			bind:value={draft.phoneNumberId}
			inputmode="numeric"
			autocomplete="off"
			placeholder="123456789012345"
			error={idError}
		/>
		<TextField
			label={isInstagram ? "Usuario" : "Número"}
			bind:value={draft.displayPhoneNumber}
			autocomplete="off"
			placeholder={isInstagram ? "@mitienda" : "+51 987 654 321"}
		/>
		<TextField
			label="Nombre"
			description="Para reconocerlo si el negocio tiene varios."
			bind:value={draft.label}
			autocomplete="off"
			placeholder="Ej. Ventas Lima"
		/>
		{#if !isInstagram}
			<TextField
				label="Id de la cuenta de WhatsApp Business"
				description="Hace falta para enviar campañas."
				bind:value={draft.wabaId}
				inputmode="numeric"
				autocomplete="off"
			/>
		{/if}
		<PasswordField
			label="Token de acceso"
			description="Sin él queda pendiente y no recibe mensajes."
			bind:value={draft.accessToken}
			autocomplete="off"
		/>
		<PasswordField
			label="Clave secreta de la app"
			description="Meta la llama App Secret."
			bind:value={draft.appSecret}
			autocomplete="off"
		/>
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
