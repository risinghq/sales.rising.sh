<script lang="ts">
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import RecordSection from "#lib/components/shared/record-section.svelte";
import {
  savePlatformSettings,
  type PlatformSettings,
} from "#lib/utils/platform-settings.js";

let { settings }: { settings: PlatformSettings } = $props();

const fields = [
  { key: "powerbi_resource_key", label: "Resource key" },
  { key: "powerbi_report_id", label: "Report id" },
  { key: "powerbi_dataset_id", label: "Dataset id" },
  { key: "powerbi_model_id", label: "Model id" },
] as const;

const draft = $state(
  untrack(() => ({
    powerbi_resource_key: settings.powerbi_resource_key,
    powerbi_report_id: settings.powerbi_report_id,
    powerbi_dataset_id: settings.powerbi_dataset_id,
    powerbi_model_id: settings.powerbi_model_id,
  })),
);
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  isSaving = true;
  try {
    await savePlatformSettings(draft);
    await invalidateAll();
    toast.success("Reporte guardado");
  } catch {
    toast.error("No se pudo guardar el reporte");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Reporte de Power BI">
	<p>Los identificadores del reporte de Cálidda que consulta GASO. Están en la dirección del reporte publicado.</p>

	<form onsubmit={save} novalidate>
		{#each fields as { key, label } (key)}
			<TextField {label} bind:value={draft[key]} autocomplete="off" spellcheck={false} />
		{/each}
		<div><Button type="submit" pending={isSaving}>Guardar</Button></div>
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
</style>
