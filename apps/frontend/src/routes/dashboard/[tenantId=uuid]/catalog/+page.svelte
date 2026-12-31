<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { goto } from "$app/navigation";
import CatalogImport from "#lib/components/catalog/catalog-import.svelte";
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

<Page title="Catálogo">
	{#snippet actions()}
		{#if auth.canEditCatalog}
			<Button size="sm" onclick={() => { isImporting = true; }}>Importar</Button>
			<Button size="sm" variant="primary" onclick={() => { isCreating = true; }}>Nuevo producto</Button>
		{/if}
	{/snippet}

	<ProductTable products={data.products} />

	<p><a href={businessPath("/catalog/promociones")}>Promociones</a></p>

	{#if auth.canEditCatalog}
		<p>
			<a href={businessPath("/catalog/faltantes")}>Mira lo que tus clientes piden y no tienes</a>
		</p>
		<ShopifyConnection />
	{/if}
</Page>

{#if auth.canEditCatalog}
	<CatalogImport bind:open={isImporting} />
	<!-- The new product's page is where its variants and photos are added. -->
	<ProductDialog bind:open={isCreating} {kind} onsaved={({ id }) => goto(businessPath(`/catalog/inventory/${id}`))} />
{/if}

<style>
	a {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
