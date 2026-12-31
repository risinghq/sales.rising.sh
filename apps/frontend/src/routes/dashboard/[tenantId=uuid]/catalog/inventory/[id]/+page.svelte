<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import { invalidateAll } from "$app/navigation";
import ProductDialog from "#lib/components/catalog/product-dialog.svelte";
import ProductImages from "#lib/components/catalog/product-images.svelte";
import VariantList from "#lib/components/catalog/variant-list.svelte";
import Facts, { type Fact } from "#lib/components/shared/facts.svelte";
import Page from "#lib/components/shared/page.svelte";
import Record from "#lib/components/shared/record.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { businessKindProfile } from "#lib/catalog/business-kinds.js";
import { PRODUCT_STATUS } from "#lib/catalog/product-status.js";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let isEditing = $state(false);

const product = $derived(data.product);
const status = $derived(PRODUCT_STATUS[product.status]);
const canEdit = $derived(auth.canEditCatalog);
const kind = $derived(businessKindProfile(auth.openTenant?.business_kind));

const facts = $derived<Fact[]>([
  { label: "Categoría", value: product.category },
  { label: "Marca", value: product.brand },
  { label: "Modelo", value: product.model },
  {
    label: "Origen",
    value: product.shopify_product_id && "Llega de Shopify",
  },
]);
</script>

<Page title={product.name} back={{ href: businessPath("/catalog"), label: "Catálogo" }}>
	{#snippet actions()}
		{#if canEdit}<Button size="sm" onclick={() => { isEditing = true; }}>Editar</Button>{/if}
	{/snippet}

	{#key product.id}
		<Record {about}>
			<VariantList productId={product.id} variants={data.variants} stock={data.stock} {canEdit} {kind} />
			<ProductImages productId={product.id} images={data.images} variants={data.variants} {canEdit} />
		</Record>
	{/key}
</Page>

<ProductDialog bind:open={isEditing} {product} {kind} onsaved={() => invalidateAll()} />

{#snippet about()}
	<RecordSection title="Datos">
		<div class="status">
			<Badge tone={status.tone}>{status.label}</Badge>
			<span>{status.meaning}</span>
		</div>
		<Facts {facts} />
	</RecordSection>

	<RecordSection title="Descripción">
		<p>{product.description || "Sin descripción. Escribe el material, el uso y la garantía para que el asistente los cuente."}</p>
	</RecordSection>
{/snippet}

<style>
	.status {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	p {
		color: var(--fg-muted);
		white-space: pre-line;
	}
</style>
