<script lang="ts" module>
import type { ProductStatus } from "@vendeya/types";

export type ProductForm = {
  name: string;
  description: string;
  category: string;
  brand: string;
  model: string;
  status: ProductStatus;
};

export type ProductProblems = { name?: string; category?: string };
</script>

<script lang="ts">
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import type { BusinessKindProfile } from "#lib/catalog/business-kinds.js";
import { PRODUCT_STATUS } from "#lib/catalog/product-status.js";

type Props = {
  form: ProductForm;
  problems?: ProductProblems;
  /** What the business sells, which picks the examples and the fields. */
  kind: BusinessKindProfile;
};

let { form = $bindable(), problems = {}, kind }: Props = $props();

const statusOptions = Object.entries(PRODUCT_STATUS).map(
  ([value, { label }]) => ({ value, label }),
);
</script>

<div class="fields">
	<TextField label="Nombre" bind:value={form.name} error={problems.name} placeholder="Ej. {kind.productExample}" autocomplete="off" />
	<TextField label="Categoría" bind:value={form.category} error={problems.category} placeholder="Ej. {kind.categoryExample}" autocomplete="off" />
	<TextareaField
		label="Descripción (opcional)"
		bind:value={form.description}
		rows={3}
		placeholder="Lo que el asistente cuenta al cliente: material, uso, garantía."
	/>
	<div class="pair">
		<TextField label="Marca (opcional)" bind:value={form.brand} autocomplete="off" />
		<!-- A shirt has no model number; one already typed stays visible. -->
		{#if kind.hasModel || form.model}
			<TextField label="Modelo (opcional)" bind:value={form.model} autocomplete="off" />
		{/if}
	</div>
	<Select
		label="Estado"
		description={PRODUCT_STATUS[form.status].meaning}
		options={statusOptions}
		value={form.status}
		onValueChange={(value) => { form.status = value as ProductStatus; }}
	/>
</div>

<style>
	.fields {
		display: grid;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: var(--space-4);
	}
</style>
