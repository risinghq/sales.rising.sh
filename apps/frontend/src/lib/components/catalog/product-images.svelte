<script lang="ts">
import type { ProductImage, ProductVariant } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { hasPart, sharedParts } from "#lib/catalog/variant-parts.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import PhotoDialog from "./photo-dialog.svelte";

type Props = {
  productId: string;
  images: ProductImage[];
  /** The product's variants, which a photo can be of. */
  variants: ProductVariant[];
  canEdit: boolean;
};

let { productId, images, variants, canEdit }: Props = $props();

/** Matches MAX_PRODUCT_IMAGES in the backend's catalog images domain. */
const MAX_IMAGES = 10;

const UPLOAD_PROBLEMS: Record<number, string> = {
  400: "no es una imagen",
  413: "pesa más de 10 MB",
};

let picker = $state<HTMLInputElement>();
let opened = $state.raw<ProductImage | undefined>();
let isOpen = $state(false);
let isUploading = $state(false);

const parts = $derived(sharedParts(variants.map(({ name }) => name)));

/** What the photo shows: an option such as "Rojo", one variant, or a count. */
function subjectOf({ variant_ids }: ProductImage): string {
  if (variant_ids.length === 0) return "Todas las variantes";

  const shown = variants.filter(({ id }) => variant_ids.includes(id));
  if (shown.length === 1) return shown[0]!.name ?? shown[0]!.sku;

  const option = parts.find((part) => {
    const group = variants.filter(({ name }) => hasPart(name, part));
    return (
      group.length === shown.length &&
      group.every((variant) => shown.includes(variant))
    );
  });
  return option ?? `${shown.length} variantes`;
}

async function uploadOne(file: File) {
  const body = new FormData();
  body.append("image", file);
  await fetchApi(`/api/catalog/products/${productId}/images`, {
    method: "POST",
    body,
  });
}

async function upload(input: HTMLInputElement) {
  const files = [...(input.files ?? [])];
  input.value = "";
  if (files.length === 0) return;

  const room = MAX_IMAGES - images.length;
  if (files.length > room)
    toast.error(`Un producto lleva hasta ${MAX_IMAGES} fotos`);

  isUploading = true;
  // In order, so the photos keep the order they were chosen in. One that is
  // refused does not stop the rest.
  for (const file of files.slice(0, room)) {
    try {
      await uploadOne(file);
    } catch (error) {
      const problem =
        error instanceof ApiError ? UPLOAD_PROBLEMS[error.status] : undefined;
      toast.error(`${file.name} ${problem ?? "no se pudo subir"}`);
    }
  }
  await invalidateAll();
  isUploading = false;
}

function open(image: ProductImage) {
  opened = image;
  isOpen = true;
}
</script>

<RecordSection title="Fotos" summary={images.length > 0 ? `${images.length} de ${MAX_IMAGES}` : undefined}>
	{#if images.length > 0}
		<ul>
			{#each images as image, index (image.id)}
				<li>
					{#if canEdit}
						<button type="button" aria-label="Foto {index + 1}: {subjectOf(image)}" onclick={() => open(image)}>
							<img src={image.url} alt="" loading="lazy" />
						</button>
					{:else}
						<img src={image.url} alt="Foto {index + 1}" loading="lazy" />
					{/if}
					{#if index === 0}<span class="cover"><Badge>Portada</Badge></span>{/if}
					{#if variants.length > 1}<p>{subjectOf(image)}</p>{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p>Sin fotos. La primera que subas será la portada, la que ve el cliente en WhatsApp.</p>
	{/if}

	{#if canEdit && images.length < MAX_IMAGES}
		<div class="actions">
			<input bind:this={picker} type="file" accept="image/*" multiple hidden onchange={(event) => upload(event.currentTarget)} />
			<Button size="sm" pending={isUploading} pendingLabel="Subiendo" onclick={() => picker?.click()}>Subir fotos</Button>
		</div>
	{/if}
</RecordSection>

{#if opened}
	<PhotoDialog bind:open={isOpen} {productId} image={opened} {images} {variants} {parts} />
{/if}

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		min-width: 0;
	}

	button {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--radius-md);
		background: none;
		cursor: pointer;

		&:hover img {
			opacity: 0.85;
		}

		&:focus-visible {
			outline: 2px solid var(--focus-ring, var(--accent));
			outline-offset: 2px;
		}
	}

	img {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
		object-fit: cover;
	}

	.cover {
		position: absolute;
		inset-block-start: var(--space-2);
		inset-inline-start: var(--space-2);
		pointer-events: none;
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	li p {
		margin-block-start: var(--space-1);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.actions {
		margin-block-start: var(--space-3);
	}
</style>
