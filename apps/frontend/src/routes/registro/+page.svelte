<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Note } from "@risinghq/ui/svelte/elements";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { MIN_PASSWORD_LENGTH } from "@vendeya/types";
import { goto } from "$app/navigation";
import AfterSignup from "#lib/components/marketing/after-signup.svelte";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { PASSWORD_TOO_SHORT_MESSAGE } from "#lib/utils/password.js";
import { SUPPORT } from "#lib/utils/support.js";

let businessName = $state("");
let name = $state("");
let email = $state("");
let password = $state("");

let wasSent = $state(false);
let isCreating = $state(false);
let refusal = $state("");
/** The address the backend refused, and why. Another address clears it. */
let refusedEmail = $state<{ email: string; reason: string } | null>(null);

const problems = $derived({
  businessName: businessName.trim()
    ? undefined
    : "Escribe el nombre de tu negocio",
  name: name.trim() ? undefined : "Escribe tu nombre",
  email: email.trim()
    ? refusedEmail?.email === email
      ? refusedEmail.reason
      : undefined
    : "Escribe tu correo",
  password:
    password.length < MIN_PASSWORD_LENGTH
      ? PASSWORD_TOO_SHORT_MESSAGE
      : undefined,
});
const shown = $derived<Partial<typeof problems>>(wasSent ? problems : {});

function explain(error: unknown) {
  const { code, status } =
    error instanceof ApiError ? error : { code: undefined, status: null };

  if (code === "email_taken")
    refusedEmail = {
      email,
      reason: "Ya hay una cuenta con ese correo. Inicia sesión.",
    };
  else if (code === "invalid_email")
    refusedEmail = { email, reason: "Escribe un correo como ana@tienda.pe" };
  else if (status === 429) refusal = "Demasiados intentos. Espera un minuto.";
  else
    refusal =
      "No pudimos crear tu cuenta. Revisa tu conexión e inténtalo de nuevo.";
}

async function create(event: SubmitEvent) {
  event.preventDefault();
  if (isCreating) return;

  wasSent = true;
  refusal = "";
  if (Object.values(problems).some(Boolean)) return;

  isCreating = true;
  try {
    const { user } = await fetchApi<{ user: typeof auth.user }>(
      "/api/auth/signup",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, name, email, password }),
      },
    );
    auth.hydrate(user);
    await goto("/dashboard", { refreshAll: true });
  } catch (error) {
    explain(error);
  } finally {
    isCreating = false;
  }
}
</script>

<PageTitle title="Crear cuenta" />

<Entrance
	title="Crea tu negocio en VendeYa"
	lead="14 días gratis, sin tarjeta. Quedas como administrador y luego puedes sumar a tu equipo."
>
	<form onsubmit={create} novalidate>
		<TextField
			label="Nombre del negocio"
			autocomplete="organization"
			maxlength={80}
			bind:value={businessName}
			error={shown.businessName}
		/>
		<TextField label="Tu nombre" autocomplete="name" maxlength={80} bind:value={name} error={shown.name} />
		<TextField label="Correo" type="email" autocomplete="username" bind:value={email} error={shown.email} />
		<PasswordField
			label="Contraseña"
			description="Mínimo {MIN_PASSWORD_LENGTH} caracteres."
			autocomplete="new-password"
			bind:value={password}
			error={shown.password}
		/>
		{#if refusal}<div role="alert"><Note tone="danger">{refusal}</Note></div>{/if}
		<Button type="submit" variant="primary" size="lg" pending={isCreating}>Crear cuenta</Button>
	</form>

	{#snippet aside()}<AfterSignup />{/snippet}

	{#snippet footer()}
		<p>¿Ya tienes cuenta? <a href="/login">Inicia sesión</a></p>
		<p>Mira <a href="/privacidad">qué datos guardamos</a>.</p>
		<p>
			¿Dudas? Escríbenos por
			<a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp al {SUPPORT.phoneDisplay}</a>
			o a <a href="mailto:{SUPPORT.email}">{SUPPORT.email}</a>.
		</p>
	{/snippet}
</Entrance>
