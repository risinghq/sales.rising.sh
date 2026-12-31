<script lang="ts">
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { Note } from "@risinghq/ui/svelte/elements";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { saveSettings } from "./save-settings.js";
import type { BusinessSettings } from "./types.js";

let { settings }: { settings: BusinessSettings } = $props();

const storedUsername = $derived(settings.calidda_username ?? "");
const hasPassword = $derived(settings._has_calidda_password === "true");
const isConnected = $derived(hasPassword && storedUsername !== "");

/** The credit checks VendeYa has suspended, as people know them. */
const suspended = $derived(
  [
    settings._platform_force_fnb_down === "true" && "Cálidda",
    settings._platform_force_gaso_down === "true" && "GASO",
  ].filter((name) => name !== false),
);

let username = $state(untrack(() => storedUsername));
let password = $state("");
let usernameError = $state<string | undefined>();
let passwordError = $state<string | undefined>();
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  usernameError = username.trim() ? undefined : "Escribe tu usuario";
  passwordError = password || hasPassword ? undefined : "Escribe tu contraseña";
  if (usernameError || passwordError) return;

  isSaving = true;
  try {
    await saveSettings({
      calidda_username: username.trim(),
      ...(password && { calidda_password: password }),
    });
    await invalidateAll();
    password = "";
    toast.success("Cuenta de Cálidda guardada");
  } catch {
    toast.error("No se pudo guardar la cuenta de Cálidda");
  } finally {
    isSaving = false;
  }
}

async function disconnect(): Promise<boolean> {
  try {
    await saveSettings({ calidda_username: "", calidda_password: "" });
    await invalidateAll();
    username = "";
    password = "";
    toast.success("Cuenta de Cálidda quitada");
    return true;
  } catch {
    toast.error("No se pudo quitar la cuenta de Cálidda");
    return false;
  }
}
</script>

<RecordSection title="Crédito Cálidda" summary={isConnected ? "Conectado" : "Opcional"}>
	<p>Si vendes con crédito Cálidda, el asistente revisa con tu cuenta si cada cliente tiene crédito.</p>

	{#if isConnected && suspended.length > 0}
		<Note tone="warning">
			Pausamos la consulta de crédito de {suspended.join(" y ")} porque está fallando. La activaremos cuando vuelva a responder.
		</Note>
	{/if}

	<form onsubmit={save} novalidate>
		<TextField label="Usuario" bind:value={username} autocomplete="off" error={usernameError} />
		<PasswordField
			label="Contraseña"
			description={hasPassword ? "Ya hay una guardada. Escribe solo para reemplazarla." : undefined}
			bind:value={password}
			autocomplete="off"
			error={passwordError}
		/>
		<div class="actions">
			<Button type="submit" pending={isSaving}>Guardar</Button>
			{#if hasPassword || storedUsername}
				<ConfirmDialog
					action="Quitar cuenta"
					title="¿Quitar la cuenta de Cálidda?"
					description="El asistente ya no podrá revisar si un cliente tiene crédito."
					onconfirm={disconnect}
				/>
			{/if}
		</div>
	</form>
</RecordSection>

<style>
	p {
		margin-block-end: var(--space-4);
		color: var(--fg-muted);
	}

	form {
		display: grid;
		gap: var(--space-4);
		max-width: 28rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
