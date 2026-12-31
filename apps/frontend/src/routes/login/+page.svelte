<script lang="ts">
import { onMount } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { Note } from "@risinghq/ui/svelte/elements";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { afterLogin } from "#lib/utils/login-path.js";

let email = $state("");
let password = $state("");
let wasSent = $state(false);
let refusal = $state("");
let isEntering = $state(false);

const emailError = $derived(
  wasSent && !email.trim() ? "Escribe tu correo" : undefined,
);
const passwordError = $derived(
  wasSent && !password ? "Escribe tu contraseña" : undefined,
);

// The page is prerendered, so only the browser knows the address's query.
const destination = () => afterLogin(page.url.searchParams.get("next"));

function refusalOf(error: unknown): string {
  const status = error instanceof ApiError ? error.status : null;
  if (status === 401) return "El correo o la contraseña no son correctos.";
  if (status === 429) return "Demasiados intentos. Espera un minuto.";
  return "No pudimos conectar con VendeYa. Revisa tu conexión e inténtalo de nuevo.";
}

async function enter(event: SubmitEvent) {
  event.preventDefault();
  if (isEntering) return;

  wasSent = true;
  refusal = "";
  if (!(email.trim() && password)) return;

  isEntering = true;
  try {
    const { user } = await fetchApi<{ user: typeof auth.user }>(
      "/api/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );
    auth.hydrate(user);
    await goto(destination(), { refreshAll: true });
  } catch (error) {
    refusal = refusalOf(error);
  } finally {
    isEntering = false;
  }
}

onMount(() => {
  if (auth.isAuthenticated) void goto(destination());
});
</script>

<PageTitle title="Iniciar sesión" />

<Entrance title="Entra a tu negocio">
	<form onsubmit={enter} novalidate>
		<TextField
			label="Correo"
			type="email"
			autocomplete="username"
			bind:value={email}
			error={emailError}
		/>
		<PasswordField label="Contraseña" bind:value={password} error={passwordError} />
		{#if refusal}<div role="alert"><Note tone="danger">{refusal}</Note></div>{/if}
		<Button type="submit" variant="primary" size="lg" pending={isEntering}>Entrar</Button>
	</form>

	{#snippet footer()}
		<p>¿Tu negocio aún no usa VendeYa? <a href="/registro">Crea una cuenta</a></p>
	{/snippet}
</Entrance>
