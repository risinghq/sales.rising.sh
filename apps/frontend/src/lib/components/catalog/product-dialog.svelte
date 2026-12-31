<script lang="ts">
import type { Product, ProductStatus } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import type { BusinessKindProfile } from "#lib/catalog/business-kinds.js";
import { PRODUCT_STATUS } from "#lib/catalog/product-status.js";
import { fetchApi } from "#lib/utils/api.js";

type Props = {
  open: boolean;
  /** The product to change. Without one, the dialog creates it. */
  product?: Product;
  /** What the business sells, which picks the examples and the fields. */
  kind: BusinessKindProfile;
  onsaved: (product: Product) => Promise<unknown>;
};

let { open = $bindable(), product, kind, onsaved }: Props = $props();

const formId = $props.id();

const statusOptions = Object.entries(PRODUCT_STATUS).map(
  ([value, { label }]) => ({ value, label }),
);

let form = $state(formOf());
let problems = $state<{ name?: string; category?: string }>({});
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    form = formOf(product);
    problems = {};
  });
});

function formOf(from?: Product) {
  return {
    name: from?.name ?? "",
    description: from?.description ?? "",
    category: from?.category ?? "",
    brand: from?.brand ?? "",
    model: from?.model ?? "",
    status: from?.status ?? ("active" as ProductStatus),
  };
}

function send(): Promise<Product> {
  return fetchApi<Product>(
    product ? `/api/catalog/products/${product.id}` : "/api/catalog/products",
    {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name.trim(),
        description: form.description.trim() || null,
        category: form.category.trim(),
        brand: form.brand.trim() || null,
        model: form.model.trim() || null,
        status: form.status,
      }),
    },
  );
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  problems = {
    name: form.name.trim() ? undefined : "Escribe el nombre",
    category: form.category.trim() ? undefined : "Escribe la categoría",
  };
  if (problems.name || problems.category) return;

  isSaving = true;
  try {
    const saved = await send();
    await onsaved(saved);
    toast.success(product ? "Producto actualizado" : "Producto creado");
    open = false;
  } catch {
    toast.error("No se pudo guardar el producto");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog bind:open title={product ? "Editar producto" : "Nuevo producto"} closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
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
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>{product ? "Guardar" : "Crear producto"}</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: var(--space-4);
	}
</style>
