<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { onMount } from "svelte";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { formatDateTime } from "#lib/utils/formatters.js";
import ShopifyDialog, { type ShopifyStatus } from "./shopify-dialog.svelte";

type SyncSummary = {
  products: number;
  created: number;
  updated: number;
  failed: number;
};

// Null while it loads, and for someone who may not connect a store: only an
// admin can read it.
let status = $state.raw<ShopifyStatus | null>(null);
let isEditing = $state(false);

onMount(load);

async function load() {
  try {
    status = await fetchApi<ShopifyStatus>("/api/admin/shopify");
  } catch {
    status = null;
  }
}

async function sync() {
  try {
    const { products, created, failed } = await fetchApi<SyncSummary>(
      "/api/admin/shopify/sync",
      { method: "POST" },
    );

    if (failed > 0)
      toast.error(`${failed} de ${products} productos no se pudieron importar`);
    else
      toast.success(
        `Catálogo sincronizado: ${products} productos, ${created} nuevos`,
      );
  } catch (error) {
    toast.error(
      error instanceof ApiError && error.status < 500
        ? error.message
        : "No se pudo sincronizar",
    );
  }
  await Promise.all([load(), invalidateAll()]);
}

async function connected() {
  await load();
  toast.success("Shopify conectado");
  await sync();
}

async function disconnect() {
  try {
    await fetchApi("/api/admin/shopify", { method: "DELETE" });
  } catch {
    toast.error("No se pudo desconectar Shopify");
    return false;
  }

  await load();
  toast.success("Shopify desconectado");
  return true;
}
</script>

{#if status}
	<div class="shopify">
		<RecordSection title="Shopify" summary={status.last_synced_at ? `Sincronizado ${formatDateTime(status.last_synced_at)}` : undefined}>
			{#if status.connected}
				<p>Conectado a {status.shop_domain}. Los productos, precios, stock y fotos llegan de tu tienda.</p>
				<div class="actions">
					<Button size="sm" onclick={sync}>Sincronizar ahora</Button>
					<Button size="sm" variant="ghost" onclick={() => { isEditing = true; }}>Cambiar claves</Button>
					<ConfirmDialog
						action="Desconectar"
						title="¿Desconectar Shopify?"
						description="Los productos importados se quedan en el catálogo, pero dejan de actualizarse."
						onconfirm={disconnect}
					/>
				</div>
			{:else}
				<p>¿Ya vendes en Shopify? Trae tus productos, precios, stock y fotos. Cada pedido confirmado se crea también en tu tienda.</p>
				<div class="actions">
					<Button size="sm" onclick={() => { isEditing = true; }}>Conectar Shopify</Button>
				</div>
			{/if}
		</RecordSection>
	</div>

	<ShopifyDialog bind:open={isEditing} webhookUrl={status.webhook_url} onsaved={connected} />
{/if}

<style>
	.shopify {
		margin-block-start: var(--space-8);
	}

	p {
		max-width: 40rem;
		color: var(--fg-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-3);
	}
</style>
