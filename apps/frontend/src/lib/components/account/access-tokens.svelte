<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import CopyLine from "#lib/components/shared/copy-line.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import SettingRow from "#lib/components/shared/setting-row.svelte";
import SettingRows from "#lib/components/shared/setting-rows.svelte";
import { fetchApi } from "#lib/utils/api.js";
import type { ApiToken } from "./types.js";

let { tokens }: { tokens: ApiToken[] } = $props();

const formId = $props.id();
const day = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium" });

let isOpen = $state(false);
let isSaving = $state(false);
let name = $state("");
let nameError = $state<string | undefined>();
/** The new token's secret. The server never answers it again. */
let secret = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  name = "";
  nameError = undefined;
  secret = undefined;
}

async function create(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  nameError = name.trim() ? undefined : "Escribe un nombre";
  if (nameError) return;

  isSaving = true;
  try {
    const created = await fetchApi<ApiToken & { token: string }>(
      "/api/auth/tokens",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      },
    );
    secret = created.token;
    await invalidateAll();
  } catch {
    toast.error("No se pudo crear el token");
  } finally {
    isSaving = false;
  }
}

async function revoke(token: ApiToken): Promise<boolean> {
  try {
    await fetchApi(`/api/auth/tokens/${token.id}`, { method: "DELETE" });
    await invalidateAll();
    toast.success("Token revocado");
    return true;
  } catch {
    toast.error("No se pudo revocar el token");
    return false;
  }
}

const lastUse = (token: ApiToken) =>
  token.last_used_at
    ? `Usado el ${day.format(token.last_used_at)}`
    : "Sin usar";
</script>

<RecordSection title="Tokens de acceso">
	<p>Un token deja que un programa use la CLI vendeya con tus permisos en este negocio.</p>

	{#if tokens.length > 0}
		<SettingRows>
			{#each tokens as token (token.id)}
				<SettingRow title={token.name} about="{lastUse(token)}, vence el {day.format(token.expires_at)}">
					<ConfirmDialog
						action="Revocar"
						title="¿Revocar «{token.name}»?"
						description="Lo que use este token deja de funcionar al instante."
						onconfirm={() => revoke(token)}
					/>
				</SettingRow>
			{/each}
		</SettingRows>
	{/if}

	<Dialog
		open={isOpen}
		onOpenChange={show}
		trigger="Crear token"
		title={secret ? "Copia tu token" : "Nuevo token"}
		description={secret
			? "Guárdalo ahora. No se vuelve a mostrar."
			: "Ponle el nombre del programa que lo usará."}
		closeOnOutsidePress={false}
	>
		{#if secret}
			<CopyLine text={secret} />
		{:else}
			<form id={formId} onsubmit={create} novalidate>
				<TextField
					label="Nombre"
					bind:value={name}
					autocomplete="off"
					maxlength={80}
					placeholder="Ej. Reporte semanal"
					error={nameError}
				/>
			</form>
		{/if}

		{#snippet actions()}
			{#if secret}
				<DialogClose>Listo</DialogClose>
			{:else}
				<DialogClose>Cancelar</DialogClose>
				<Button type="submit" form={formId} variant="primary" pending={isSaving}>Crear</Button>
			{/if}
		{/snippet}
	</Dialog>
</RecordSection>

<style>
	p {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}
</style>
