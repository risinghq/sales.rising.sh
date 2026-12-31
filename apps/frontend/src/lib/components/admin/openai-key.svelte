<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError } from "#lib/utils/api.js";
import { saveSettings } from "./save-settings.js";

let { hasKey }: { hasKey: boolean } = $props();

let key = $state("");
let keyError = $state<string | undefined>();
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  keyError = key.trim() ? undefined : "Pega tu clave de OpenAI";
  if (keyError) return;

  isSaving = true;
  try {
    await saveSettings({ openai_api_key: key.trim() });
    await invalidateAll();
    key = "";
    toast.success("Clave guardada");
  } catch (error) {
    if (error instanceof ApiError && error.code === "invalid_openai_key")
      keyError = "OpenAI rechazó la clave. Revisa que esté completa y activa.";
    else toast.error("No se pudo guardar la clave");
  } finally {
    isSaving = false;
  }
}

async function remove(): Promise<boolean> {
  try {
    await saveSettings({ openai_api_key: "" });
    await invalidateAll();
    toast.success("Clave quitada");
    return true;
  } catch {
    toast.error("No se pudo quitar la clave");
    return false;
  }
}
</script>

<RecordSection title="OpenAI" summary={hasKey ? "Clave guardada" : "Falta tu clave"}>
	<p>
		{hasKey
			? "El asistente responde a tus clientes con tu cuenta de OpenAI."
			: "Sin clave, el asistente no responde y cada conversación pasa a una persona."}
	</p>

	{#if !hasKey}
		<ol>
			<li>
				Entra a
				<a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com/api-keys</a>
				con tu cuenta, o crea una.
			</li>
			<li>Agrega saldo en Billing. OpenAI cobra por uso, y Reportes te muestra el gasto.</li>
			<li>Pulsa Create new secret key, copia la clave y pégala aquí.</li>
		</ol>
	{/if}

	<form onsubmit={save} novalidate>
		<PasswordField
			label={hasKey ? "Clave nueva" : "Clave de OpenAI"}
			description="Se guarda cifrada y no se vuelve a mostrar."
			bind:value={key}
			autocomplete="off"
			placeholder="sk-…"
			error={keyError}
		/>
		<div class="actions">
			<Button type="submit" pending={isSaving}>{hasKey ? "Reemplazar clave" : "Guardar clave"}</Button>
			{#if hasKey}
				<ConfirmDialog
					action="Quitar clave"
					title="¿Quitar la clave de OpenAI?"
					description="El asistente dejará de responder y cada conversación pasará a una persona."
					onconfirm={remove}
				/>
			{/if}
		</div>
	</form>
</RecordSection>

<style>
	p,
	ol {
		margin-block-end: var(--space-4);
		color: var(--fg-muted);
	}

	ol {
		display: grid;
		gap: var(--space-1);
		padding-inline-start: var(--space-5);
		list-style: decimal;
	}

	a {
		color: var(--fg);
		text-decoration: underline;
		overflow-wrap: anywhere;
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
