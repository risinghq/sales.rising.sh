<script lang="ts">
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import type { Profile } from "./types.js";

let { profile }: { profile: Profile } = $props();

let name = $state(untrack(() => profile.name));
let phoneNumber = $state(untrack(() => profile.phoneNumber ?? ""));
let nameError = $state<string | undefined>();
let phoneError = $state<string | undefined>();
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  phoneError = undefined;
  nameError = name.trim() ? undefined : "Escribe tu nombre";
  if (nameError) return;

  isSaving = true;
  try {
    const saved = await fetchApi<Omit<Profile, "email">>("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phoneNumber }),
    });
    name = saved.name;
    phoneNumber = saved.phoneNumber ?? "";
    if (auth.user) auth.user.name = saved.name;
    toast.success("Datos guardados");
  } catch (error) {
    if (error instanceof ApiError && error.code === "invalid_phone")
      phoneError = "Escribe el número completo, como 987 654 321";
    else toast.error("No se pudieron guardar tus datos");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Tus datos">
	<form onsubmit={save} novalidate>
		<TextField label="Nombre" bind:value={name} autocomplete="name" maxlength={80} error={nameError} />
		<TextField
			label="WhatsApp"
			description="Te avisamos aquí cuando escribe un cliente que atiendes. Déjalo vacío para no recibir avisos."
			bind:value={phoneNumber}
			type="tel"
			autocomplete="tel"
			placeholder="987 654 321"
			error={phoneError}
		/>
		<div><Button type="submit" pending={isSaving}>Guardar</Button></div>
	</form>
</RecordSection>

<style>
	form {
		display: grid;
		gap: var(--space-4);
		max-width: 28rem;
	}
</style>
