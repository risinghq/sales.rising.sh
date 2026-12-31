<script lang="ts">
import { Badge } from "@risinghq/ui/svelte/elements";
import Facts from "#lib/components/shared/facts.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { formatPrice } from "#lib/utils/formatters.js";
import type { ProviderLookup } from "#lib/utils/provider-lookup.js";

let { lookup }: { lookup: ProviderLookup } = $props();

const outcomes = {
  eligible: { label: "Califica", tone: "success", note: "" },
  not_eligible: {
    label: "No califica",
    tone: "danger",
    note: "Cálidda no le ofrece una línea de crédito.",
  },
  system_outage: {
    label: "Sin respuesta",
    tone: "warning",
    note: "Ningún proveedor respondió. Intenta de nuevo más tarde.",
  },
  // The check could not run at all.
  error: {
    label: "Sin respuesta",
    tone: "warning",
    note: "No se pudo hacer la consulta. Intenta de nuevo más tarde.",
  },
} as const;
const providers = { fnb: "FNB (Cálidda)", powerbi: "GASO (Power BI)" };

const result = $derived(lookup.result);
const outcome = $derived(outcomes["error" in result ? "error" : result.status]);

const person = $derived.by(() => {
  if ("error" in result || result.status !== "eligible") return [];
  return [
    { label: "Cliente", value: result.name },
    { label: "Línea", value: `S/ ${formatPrice(result.credit)}` },
    { label: "Nivel NSE", value: result.nse?.toString() },
    { label: "Aprobó", value: providers[result.source] },
  ];
});
const standing = (key: string) =>
  lookup.providersChecked.includes(key) ? "Consultado" : "No consultado";
</script>

<RecordSection title="DNI {lookup.dni}">
	<p><Badge tone={outcome.tone}>{outcome.label}</Badge> {outcome.note}</p>

	<Facts
		facts={[
			...person,
			{ label: providers.fnb, value: standing("fnb") },
			{ label: providers.powerbi, value: standing("gaso") },
		]}
	/>
</RecordSection>

<style>
	p {
		margin-block-end: var(--space-4);
	}
</style>
