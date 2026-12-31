<script lang="ts">
import { DOCUMENT_TYPES } from "@vendeya/types";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { Columns } from "@risinghq/ui/svelte/layout";
import { Select } from "@risinghq/ui/svelte/select";
import {
  type CustomerForm,
  documentTypeLabels,
} from "#lib/utils/customer-form.js";

type Props = {
  form: CustomerForm;
  errors: Partial<Record<keyof CustomerForm, string>>;
};

let { form = $bindable(), errors }: Props = $props();

const NO_DOCUMENT = "none";

const documentOptions = [
  { value: NO_DOCUMENT, label: "Sin documento" },
  ...DOCUMENT_TYPES.map((type) => ({
    value: type,
    label: documentTypeLabels[type],
  })),
];

function setDocumentType(value: string | null) {
  form.documentType = value === NO_DOCUMENT ? "" : (value ?? "");
  // Its field is hidden without a type, so a number left there would be stuck.
  if (!form.documentType) form.documentNumber = "";
}
</script>

<div>
	<TextField label="Nombre" bind:value={form.name} autocomplete="off" error={errors.name} />
	<Columns>
		<TextField label="Teléfono (opcional)" bind:value={form.phone} type="tel" autocomplete="off" placeholder="999 888 777" error={errors.phone} />
		<TextField label="Correo (opcional)" bind:value={form.email} type="email" autocomplete="off" error={errors.email} />
		<Select label="Documento" options={documentOptions} value={form.documentType || NO_DOCUMENT} onValueChange={setDocumentType} error={errors.documentType} />
		{#if form.documentType}
			<TextField label="Número de documento" bind:value={form.documentNumber} autocomplete="off" error={errors.documentNumber} />
		{/if}
	</Columns>
	<TextareaField label="Notas (opcional)" bind:value={form.notes} rows={2} placeholder="Ej. Prefiere entregas por la tarde" />
</div>

<style>
	div {
		display: grid;
		gap: var(--space-4);
	}
</style>
