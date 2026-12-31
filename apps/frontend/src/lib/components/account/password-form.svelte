<script lang="ts">
import { MIN_PASSWORD_LENGTH } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { PASSWORD_TOO_SHORT_MESSAGE } from "#lib/utils/password.js";

/** The account the browser's password manager updates. */
let { email }: { email: string } = $props();

let current = $state("");
let next = $state("");
let currentError = $state<string | undefined>();
let nextError = $state<string | undefined>();
let isSaving = $state(false);

async function change(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  currentError = current ? undefined : "Escribe tu contraseña actual";
  nextError =
    next.length < MIN_PASSWORD_LENGTH ? PASSWORD_TOO_SHORT_MESSAGE : undefined;
  if (currentError || nextError) return;

  isSaving = true;
  try {
    await fetchApi("/api/auth/me/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: current, newPassword: next }),
    });
    current = "";
    next = "";
    toast.success("Contraseña cambiada. Las demás sesiones se cerraron.");
  } catch (error) {
    if (error instanceof ApiError && error.code === "wrong_password")
      currentError = "La contraseña actual no es correcta";
    else toast.error("No se pudo cambiar la contraseña");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Contraseña">
	<form onsubmit={change} novalidate>
		<input type="hidden" name="username" value={email} autocomplete="username" />
		<PasswordField label="Contraseña actual" bind:value={current} autocomplete="current-password" error={currentError} />
		<PasswordField
			label="Contraseña nueva"
			description="Al menos {MIN_PASSWORD_LENGTH} caracteres. Se cerrarán tus sesiones en otros dispositivos."
			bind:value={next}
			autocomplete="new-password"
			error={nextError}
		/>
		<div><Button type="submit" pending={isSaving}>Cambiar contraseña</Button></div>
	</form>
</RecordSection>

<style>
	form {
		display: grid;
		gap: var(--space-4);
		max-width: 28rem;
	}
</style>
