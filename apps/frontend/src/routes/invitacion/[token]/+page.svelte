<script lang="ts">
import { onMount } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { Note, Skeleton } from "@risinghq/ui/svelte/elements";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { MIN_PASSWORD_LENGTH } from "@vendeya/types";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { PASSWORD_TOO_SHORT_MESSAGE } from "#lib/utils/password.js";
import { roleLabel } from "#lib/utils/roles.js";

type Preview = {
  tenantName: string;
  email: string;
  role: string;
  hasAccount: boolean;
};

const api = `/api/auth/invitations/${encodeURIComponent(page.params.token ?? "")}`;

let link = $state<Preview | "loading" | "invalid" | "failed">("loading");
let name = $state("");
let password = $state("");
let wasSent = $state(false);
let wrongPassword = $state<string | null>(null);
let refusal = $state("");
let isJoining = $state(false);

const preview = $derived(typeof link === "string" ? null : link);
const nameProblem = $derived(
  preview?.hasAccount || name.trim() ? undefined : "Escribe tu nombre",
);
const passwordProblem = $derived.by(() => {
  if (!password) return "Escribe tu contraseña";
  if (password === wrongPassword) return "La contraseña no es correcta";
  if (!preview?.hasAccount && password.length < MIN_PASSWORD_LENGTH)
    return PASSWORD_TOO_SHORT_MESSAGE;
});

async function read() {
  link = "loading";
  try {
    link = await fetchApi<Preview>(api);
  } catch (error) {
    const isGone = error instanceof ApiError && error.status === 404;
    link = isGone ? "invalid" : "failed";
  }
}

function explain(error: unknown) {
  const status = error instanceof ApiError ? error.status : null;

  if (status === 404) link = "invalid";
  else if (status === 401) wrongPassword = password;
  else if (status === 403)
    refusal =
      "Tu cuenta está desactivada. Pide a quien te invitó que la reactive.";
  else if (status === 429) refusal = "Demasiados intentos. Espera un minuto.";
  else
    refusal =
      "No pudimos aceptar la invitación. Revisa tu conexión e inténtalo de nuevo.";
}

async function join(event: SubmitEvent) {
  event.preventDefault();
  if (isJoining || !preview) return;

  wasSent = true;
  refusal = "";
  if (nameProblem || passwordProblem) return;

  isJoining = true;
  try {
    const { user } = await fetchApi<{ user: typeof auth.user }>(
      `${api}/accept`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          preview.hasAccount ? { password } : { name, password },
        ),
      },
    );
    auth.hydrate(user);
    await goto("/dashboard", { refreshAll: true });
  } catch (error) {
    explain(error);
  } finally {
    isJoining = false;
  }
}

// The browser asks, not the server: the backend limits these requests by the
// visitor's address, which a server load does not carry.
onMount(read);
</script>

<PageTitle title="Invitación" />

{#if preview}
	<Entrance
		title="Únete a {preview.tenantName}"
		lead="Te invitaron como {roleLabel(preview.role).toLowerCase()} con el correo {preview.email}. {preview.hasAccount
			? 'Confirma con la contraseña de tu cuenta.'
			: 'Elige tu nombre y una contraseña.'}"
	>
		<form onsubmit={join} novalidate>
			{#if preview.hasAccount}
				<PasswordField
					label="Contraseña"
					bind:value={password}
					error={wasSent ? passwordProblem : undefined}
				/>
			{:else}
				<TextField
					label="Tu nombre"
					autocomplete="name"
					maxlength={80}
					bind:value={name}
					error={wasSent ? nameProblem : undefined}
				/>
				<PasswordField
					label="Contraseña"
					description="Mínimo {MIN_PASSWORD_LENGTH} caracteres."
					autocomplete="new-password"
					bind:value={password}
					error={wasSent ? passwordProblem : undefined}
				/>
			{/if}
			{#if refusal}<div role="alert"><Note tone="danger">{refusal}</Note></div>{/if}
			<Button type="submit" variant="primary" size="lg" pending={isJoining}>Unirme</Button>
		</form>
	</Entrance>
{:else if link === "invalid"}
	<Entrance
		title="Este enlace ya no sirve"
		lead="Se usó, venció o fue anulado. Pide un enlace nuevo a quien te invitó."
	>
		{#snippet footer()}<p>¿Ya tienes cuenta? <a href="/login">Inicia sesión</a></p>{/snippet}
	</Entrance>
{:else if link === "failed"}
	<Entrance
		title="No pudimos abrir la invitación"
		lead="El enlace puede estar bien. Revisa tu conexión o espera un minuto."
	>
		<div class="retry"><Button onclick={read}>Reintentar</Button></div>
	</Entrance>
{:else}
	<Entrance title="Abriendo tu invitación…">
		<div class="retry" aria-hidden="true"><Skeleton style="height: 6rem" /></div>
	</Entrance>
{/if}

<style>
	.retry {
		margin-block-start: var(--space-6);
	}
</style>
