<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { fetchApi } from "#lib/utils/api.js";
import { formatDateTime } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";

let { orderId }: { orderId: string } = $props();

type PayLink = { url: string; amount_cents: number; expires_at: number };
let link = $state<PayLink | null>(null);

async function create() {
  try {
    link = await fetchApi<PayLink>(`/api/orders/${orderId}/taypi-link`, {
      method: "POST",
    });
  } catch (error) {
    toast.error((error as Error).message);
  }
}

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copiado");
  } catch {
    toast.error("No se pudo copiar. Selecciona el link y cópialo.");
  }
}
</script>

{#if link}
	{const { url, amount_cents, expires_at } = $derived(link)}
	<div class="link">
		<p>Link por S/ {formatCents(amount_cents)}, vence {formatDateTime(expires_at)}. El pago se registra solo.</p>
		<code>{url}</code>
		<Button size="sm" onclick={() => copy(url)}>Copiar link</Button>
	</div>
{:else}
	<Button variant="ghost" onclick={create}>Crear link de pago TAYPI</Button>
{/if}

<style>
	.link {
		display: grid;
		flex-basis: 100%;
		gap: var(--space-2);
		justify-items: start;
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	code {
		overflow-wrap: anywhere;
		font-size: var(--text-sm);
		user-select: all;
	}
</style>
