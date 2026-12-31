<script lang="ts">
import type { ProductImage, ProductVariant } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox, Switch } from "@risinghq/ui/svelte/checkbox";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import { hasPart } from "#lib/catalog/variant-parts.js";
import { fetchApi } from "#lib/utils/api.js";

type Props = {
  open: boolean;
  productId: string;
  image: ProductImage;
  /** Every photo of the product, in order. The first is the cover. */
  images: ProductImage[];
  variants: ProductVariant[];
  /** The options that pick out a group of variants, such as "Rojo". */
  parts: string[];
};

let {
  open = $bindable(),
  productId,
  image,
  images,
  variants,
  parts,
}: Props = $props();

let chosen = $state.raw<string[]>([]);
let isCover = $state(false);
let isSaving = $state(false);

const wasCover = $derived(images[0]?.id === image.id);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    chosen = image.variant_ids;
    isCover = wasCover;
  });
});

function groupOf(part: string) {
  return variants.filter(({ name }) => hasPart(name, part)).map(({ id }) => id);
}

function choose(ids: string[], wanted: boolean) {
  const others = chosen.filter((id) => !ids.includes(id));
  chosen = wanted ? [...others, ...ids] : others;
}

function put(path: string, body: unknown) {
  return fetchApi(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function save() {
  isSaving = true;
  try {
    await put(`/api/catalog/images/${image.id}/variants`, {
      variant_ids: chosen,
    });

    if (isCover && !wasCover) {
      const others = images.filter(({ id }) => id !== image.id);
      await put(`/api/catalog/products/${productId}/images/order`, {
        ids: [image, ...others].map(({ id }) => id),
      });
    }
    open = false;
  } catch {
    toast.error("No se pudieron guardar los cambios de la foto");
  }
  await invalidateAll();
  isSaving = false;
}

async function remove() {
  try {
    await fetchApi(`/api/catalog/images/${image.id}`, { method: "DELETE" });
  } catch {
    toast.error("No se pudo eliminar la foto");
    return false;
  }

  await invalidateAll();
  toast.success("Foto eliminada");
  open = false;
  return true;
}
</script>

<Dialog bind:open title="Foto" closeOnOutsidePress={false}>
	<img src={image.url} alt="" />

	{#if !wasCover}<Switch bind:checked={isCover}>Usar como portada</Switch>{/if}

	{#if variants.length > 1}
		<fieldset>
			<legend>¿Qué variantes muestra?</legend>
			<p>El asistente la envía cuando preguntan por ellas. Sin ninguna marcada, sirve para todas.</p>

			{#if parts.length > 0}
				<div class="parts">
					{#each parts as part (part)}
						{@render partButton(part)}
					{/each}
				</div>
			{/if}

			<div class="variants">
				{#each variants as { id, name, sku } (id)}
					<Checkbox checked={chosen.includes(id)} onCheckedChange={(checked) => choose([id], checked === true)}>{name ?? sku}</Checkbox>
				{/each}
			</div>
		</fieldset>
	{/if}

	{#snippet actions()}
		<div class="remove">
			<ConfirmDialog action="Eliminar" title="¿Eliminar esta foto?" description="El asistente deja de enviarla. No se puede deshacer." onconfirm={remove} />
		</div>
		<DialogClose>Cancelar</DialogClose>
		<Button variant="primary" pending={isSaving} onclick={save}>Guardar</Button>
	{/snippet}
</Dialog>

{#snippet partButton(part: string)}
	{const group = $derived(groupOf(part))}
	{const isWhole = $derived(group.every((id) => chosen.includes(id)))}
	<Button size="sm" aria-pressed={isWhole} variant={isWhole ? "primary" : "secondary"} onclick={() => choose(group, !isWhole)}>{part}</Button>
{/snippet}

<style>
	img {
		width: 100%;
		max-height: 16rem;
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
		object-fit: contain;
	}

	fieldset {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		font-weight: var(--weight-medium);
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.parts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.variants {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: var(--space-2);
		max-height: 12rem;
		overflow-y: auto;
	}

	.remove {
		margin-inline-end: auto;
	}
</style>
