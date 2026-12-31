<script lang="ts">
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import LookupResult from "#lib/components/platform/lookup-result.svelte";
import Page from "#lib/components/shared/page.svelte";
import { fetchApi } from "#lib/utils/api.js";
import type { ProviderLookup } from "#lib/utils/provider-lookup.js";
import { validateDni } from "#lib/utils/validation.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const businesses = $derived(
  data.tenants.map(({ id, name }) => ({ value: id, label: name })),
);

let businessId = $state<string | null>(
  untrack(() => (data.tenants.length === 1 ? data.tenants[0]!.id : null)),
);
let dni = $state("");
let businessError = $state<string | undefined>();
let dniError = $state<string | undefined>();
let isAsking = $state(false);
let lookup = $state<ProviderLookup | null>(null);

async function ask(event: SubmitEvent) {
  event.preventDefault();
  if (isAsking) return;

  businessError = businessId ? undefined : "Elige un negocio";
  dniError = validateDni(dni.trim()) ?? undefined;
  if (!businessId || dniError) return;

  isAsking = true;
  lookup = null;
  try {
    lookup = await fetchApi<ProviderLookup>(`/api/providers/${dni.trim()}`, {
      params: { tenant: businessId },
    });
  } catch {
    toast.error("No se pudo hacer la consulta. Intenta de nuevo.");
  } finally {
    isAsking = false;
  }
}
</script>

<Page title="Consulta de crédito" width="narrow">
	<form onsubmit={ask} novalidate>
		<Select
			label="Negocio"
			description="La consulta usa su cuenta de Cálidda."
			options={businesses}
			placeholder="Elige un negocio"
			bind:value={businessId}
			error={businessError}
		/>
		<TextField
			label="DNI del cliente"
			bind:value={dni}
			inputmode="numeric"
			autocomplete="off"
			maxlength={8}
			error={dniError}
		/>
		<div><Button type="submit" variant="primary" pending={isAsking}>Consultar</Button></div>
	</form>

	<div aria-live="polite">
		{#if lookup}<LookupResult {lookup} />{/if}
	</div>
</Page>

<style>
	form {
		display: grid;
		gap: var(--space-4);
		max-width: 28rem;
		margin-block-end: var(--space-8);
	}
</style>
