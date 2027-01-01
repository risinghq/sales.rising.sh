<script lang="ts">
import type { Product } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import type { BusinessKindProfile } from "#lib/catalog/business-kinds.js";
import { fetchApi } from "#lib/utils/api.js";
import ProductFields, {
  type ProductForm,
  type ProductProblems,
} from "./product-fields.svelte";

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

let form = $state(formOf());
let problems = $state<ProductProblems>({});
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    form = formOf(product);
    problems = {};
  });
});

function formOf(from?: Product): ProductForm {
  return {
    name: from?.name ?? "",
    description: from?.description ?? "",
    category: from?.category ?? "",
    brand: from?.brand ?? "",
    model: from?.model ?? "",
    status: from?.status ?? "active",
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
		<ProductFields bind:form {problems} {kind} />
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>{product ? "Guardar" : "Crear producto"}</Button>
	{/snippet}
</Dialog>

