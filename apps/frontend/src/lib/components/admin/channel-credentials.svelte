<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import CopyLine from "#lib/components/shared/copy-line.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import type { ChannelAccount } from "./types.js";

let { account }: { account: ChannelAccount } = $props();

const formId = $props.id();
const KEEP = "Ya hay una guardada. Escribe solo para reemplazarla.";

let isOpen = $state(false);
let isSaving = $state(false);
let accessToken = $state("");
let appSecret = $state("");
let verifyToken = $state("");
let problem = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  accessToken = "";
  appSecret = "";
  verifyToken = "";
  problem = undefined;
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  const typed = Object.entries({ accessToken, appSecret, verifyToken })
    .map(([key, value]) => [key, value.trim()])
    .filter(([, value]) => value !== "");
  problem =
    typed.length > 0 ? undefined : "Escribe el dato que quieres cambiar";
  if (problem) return;

  isSaving = true;
  try {
    await fetchApi(`/api/admin/channels/${account.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(typed)),
    });
    await invalidateAll();
    toast.success("Conexión guardada");
    isOpen = false;
  } catch {
    problem = "No se pudo guardar. Inténtalo otra vez.";
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog
	open={isOpen}
	onOpenChange={show}
	trigger="Configurar"
	title="Conexión con Meta"
	description="Estos datos están en tu app de Meta, para el id {account.phone_number_id}."
	closeOnOutsidePress={false}
>
	<form id={formId} onsubmit={save} novalidate>
		<div class="paste">
			En el webhook de tu app, pega esta URL:
			<CopyLine text={account.webhook_url} />
		</div>
		{#if account.verify_token}
			<div class="paste">
				Y este token de verificación:
				<CopyLine text={account.verify_token} />
			</div>
		{/if}

		<PasswordField
			label="Token de acceso"
			description={account.has_access_token ? "Ya hay uno guardado. Escribe solo para reemplazarlo." : undefined}
			bind:value={accessToken}
			autocomplete="off"
		/>
		<PasswordField
			label="Clave secreta de la app"
			description={account.has_app_secret ? KEEP : "Meta la llama App Secret."}
			bind:value={appSecret}
			autocomplete="off"
		/>
		{#if auth.isPlatformOperator}
			<PasswordField
				label="Otro token de verificación"
				description="Déjalo vacío para conservar el de arriba."
				bind:value={verifyToken}
				autocomplete="off"
			/>
		{/if}
		{#if problem}<p role="alert">{problem}</p>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Guardar</Button>
	{/snippet}
</Dialog>

<style>
	form,
	.paste {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.paste {
		gap: var(--space-2);
	}

	p {
		color: var(--danger);
	}
</style>
