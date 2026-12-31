<script lang="ts">
import { BUSINESS_KINDS } from "@vendeya/types";
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { BUSINESS_KIND_PROFILES } from "#lib/catalog/business-kinds.js";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { fetchApi } from "#lib/utils/api.js";

type Business = { name: string; business_kind?: string | null };

let { business }: { business: Business } = $props();

/** The API's limit on the name. */
const MAX_NAME = 80;
const kinds = BUSINESS_KINDS.map((kind) => ({
  value: kind,
  label: BUSINESS_KIND_PROFILES[kind].label,
}));

let name = $state(untrack(() => business.name));
let kind = $state<string | null>(untrack(() => business.business_kind ?? null));
let nameError = $state<string | undefined>();
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  nameError = name.trim() ? undefined : "Escribe el nombre de tu negocio";
  if (nameError) return;

  isSaving = true;
  try {
    await fetchApi("/api/admin/business", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, business_kind: kind ?? undefined }),
    });
    await auth.loadTenants();
    toast.success("Negocio guardado");
  } catch {
    toast.error("No se pudo guardar tu negocio");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Tu negocio">
	<form onsubmit={save} novalidate>
		<TextField label="Nombre" bind:value={name} autocomplete="organization" maxlength={MAX_NAME} error={nameError} />
		<Select
			label="Qué vendes"
			description="El catálogo sugiere opciones según esto, como tallas para ropa."
			options={kinds}
			placeholder="Elige una opción"
			bind:value={kind}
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
