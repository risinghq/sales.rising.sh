<script lang="ts" module>
export type ShopifyStatus = {
  connected: boolean;
  shop_domain: string | null;
  last_synced_at: number | null;
  webhook_url: string;
};
</script>

<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { CopyButton } from "@risinghq/ui/svelte/copy-button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";

type Props = {
  open: boolean;
  /** Where Shopify sends this business's changes. */
  webhookUrl: string;
  onsaved: () => void;
};

let { open = $bindable(false), webhookUrl, onsaved }: Props = $props();

const formId = $props.id();

let domain = $state("");
let token = $state("");
let secret = $state("");
let refusal = $state<string | undefined>();
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;

  untrack(() => {
    domain = "";
    token = "";
    secret = "";
    refusal = undefined;
  });
});

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  isSaving = true;
  refusal = undefined;
  try {
    await fetchApi("/api/admin/shopify", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shop_domain: domain,
        access_token: token,
        webhook_secret: secret,
      }),
    });
    open = false;
    onsaved();
  } catch (error) {
    if (error instanceof ApiError && error.status === 400)
      refusal = error.message;
    else toast.error("No se pudo conectar Shopify");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog bind:open title="Conectar Shopify" description="Son dos pasos en el panel de Shopify." closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<TextField label="Dominio de la tienda" bind:value={domain} placeholder="mitienda.myshopify.com" autocomplete="off" />

		<section>
			<h3>1. Crea una app</h3>
			<p>
				En Configuración › Apps › Desarrollar apps, con los permisos <code>read_products</code>,
				<code>read_inventory</code> y <code>write_orders</code>.
			</p>
			<TextField type="password" label="Token de Admin API" bind:value={token} placeholder="shpat_…" autocomplete="off" />
		</section>

		<section>
			<h3>2. Avisa de los cambios</h3>
			<p>
				En Configuración › Notificaciones › Webhooks, crea uno para <code>products/update</code>,
				<code>products/delete</code> e <code>inventory_levels/update</code> con esta dirección:
			</p>
			<div class="address"><code>{webhookUrl}</code> <CopyButton text={webhookUrl} /></div>
			<TextField type="password" label="Secreto de los webhooks" bind:value={secret} autocomplete="off" />
		</section>

		{#if refusal}<p class="refusal" role="alert">{refusal}</p>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Conectar</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-6);
	}

	section {
		display: grid;
		gap: var(--space-2);
		min-width: 0;
	}

	h3 {
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	code {
		font-size: var(--text-xs);
		overflow-wrap: anywhere;
	}

	.address {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
	}

	.refusal {
		color: var(--danger);
	}
</style>
