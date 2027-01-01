<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { goto } from "$app/navigation";
import CatalogImport from "#lib/components/catalog/catalog-import.svelte";
import CatalogTabs from "#lib/components/catalog/catalog-tabs.svelte";
import ProductDialog from "#lib/components/catalog/product-dialog.svelte";
import ProductTable from "#lib/components/catalog/product-table.svelte";
import ShopifyConnection from "#lib/components/catalog/shopify-connection.svelte";
import Page from "#lib/components/shared/page.svelte";
import { businessKindProfile } from "#lib/catalog/business-kinds.js";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let isImporting = $state(false);
let isCreating = $state(false);

const kind = $derived(businessKindProfile(auth.openTenant?.business_kind));
</script>

<Page icon="box" title="Catálogo" width="list">
	{#snippet actions()}
		{#if auth.canEditCatalog}
			<Button size="sm" onclick={() => { isImporting = true; }}>Importar</Button>
			<Button size="sm" variant="primary" onclick={() => { isCreating = true; }}>Nuevo producto</Button>
		{/if}
	{/snippet}

	<ProductTable
		products={data.products}
		{views}
		rowHref={(product) => businessPath(`/catalog/inventory/${product.id}`)}
	/>

	{#if auth.canEditCatalog}
		<div class="shopify"><ShopifyConnection /></div>
	{/if}
</Page>

{#snippet views()}<CatalogTabs />{/snippet}

{#if auth.canEditCatalog}
	<CatalogImport bind:open={isImporting} />
	<!-- The new product's page is where its variants and photos are added. -->
	<ProductDialog bind:open={isCreating} {kind} onsaved={({ id }) => goto(businessPath(`/catalog/inventory/${id}`))} />
{/if}

<style>
	.shopify {
		padding-inline: var(--space-4);
	}
</style>
