<script lang="ts">
import type { Promotion } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import PromotionDialog from "#lib/components/catalog/promotion-dialog.svelte";
import PromotionTable from "#lib/components/catalog/promotion-table.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageProps } from "./$types";

const NOTE =
  "El asistente las ofrece y cada pedido nuevo las descuenta. Cada producto del pedido usa una sola promoción.";

let { data }: PageProps = $props();

let isOpen = $state(false);
/** The promotion the dialog edits, or null for a new one. */
let opened = $state<Promotion | null>(null);

function edit(promotion: Promotion | null) {
  opened = promotion;
  isOpen = true;
}
</script>

<Page title="Promociones" back={{ href: businessPath("/catalog"), label: "Catálogo" }} note={data.promotions.length > 0 ? NOTE : undefined}>
	{#snippet actions()}
		{#if auth.canEditCatalog}
			<Button size="sm" variant="primary" onclick={() => edit(null)}>Nueva promoción</Button>
		{/if}
	{/snippet}

	{#if data.promotions.length > 0}
		<PromotionTable
			promotions={data.promotions}
			products={data.products}
			onopen={auth.canEditCatalog ? edit : undefined}
		/>
	{:else}
		<EmptyState
			title="Aún no tienes promociones"
			description="Crea un descuento, un pack como 2 por S/ 80 o un 3x2. El asistente lo ofrecerá y lo descontará del pedido. Nunca ofrece otro descuento."
		/>
	{/if}
</Page>

{#if auth.canEditCatalog}
	<PromotionDialog bind:open={isOpen} promotion={opened} products={data.products} stock={data.stock} />
{/if}
