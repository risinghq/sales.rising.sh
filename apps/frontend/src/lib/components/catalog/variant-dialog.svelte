<script lang="ts">
import type { ProductVariant } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Switch } from "@risinghq/ui/svelte/checkbox";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import {
  priceBody,
  priceProblems,
  variantForm,
} from "#lib/catalog/variant-form.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";

type Props = {
  open: boolean;
  productId: string;
  /** The variant to change. Without one, the dialog creates it. */
  variant?: ProductVariant;
  /** A name this kind of business would use, such as "M / Rojo". */
  example: string;
};

let { open = $bindable(), productId, variant, example }: Props = $props();

const formId = $props.id();

let form = $state(variantForm());
let problems = $state<{ sku?: string; price?: string; cost?: string }>({});
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    form = variantForm(variant);
    problems = {};
  });
});

function send() {
  return fetchApi(
    variant
      ? `/api/catalog/variants/${variant.id}`
      : `/api/catalog/products/${productId}/variants`,
    {
      method: variant ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name.trim() || null,
        sku: form.sku.trim() || undefined,
        is_active: form.isActive,
        ...priceBody(form),
      }),
    },
  );
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  problems = priceProblems(form);
  if (variant && !form.sku.trim()) problems.sku = "Escribe el SKU";
  if (Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    await send();
    await invalidateAll();
    toast.success(variant ? "Variante actualizada" : "Variante agregada");
    open = false;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      problems = { sku: "Otra variante ya usa este SKU" };
    else toast.error("No se pudo guardar la variante");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog bind:open title={variant ? "Editar variante" : "Nueva variante"} closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<TextField
			label="Nombre (opcional)"
			description="La opción que elige el cliente. Déjalo vacío si el producto tiene una sola forma."
			bind:value={form.name}
			placeholder="Ej. {example}"
			autocomplete="off"
		/>
		<div class="pair">
			<TextField label="Precio (S/)" bind:value={form.price} error={problems.price} inputmode="decimal" placeholder="49.90" autocomplete="off" />
			<TextField label="Costo (opcional)" bind:value={form.cost} error={problems.cost} inputmode="decimal" placeholder="21.00" autocomplete="off" />
		</div>
		<TextField
			label={variant ? "SKU" : "SKU (opcional)"}
			description={variant ? undefined : "Tu código interno. Si lo dejas vacío, se crea uno."}
			bind:value={form.sku}
			error={problems.sku}
			placeholder="Ej. POLO-ROJO-M"
			autocomplete="off"
		/>
		{#if variant}<Switch bind:checked={form.isActive}>Se vende</Switch>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>{variant ? "Guardar" : "Agregar"}</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
	}
</style>
