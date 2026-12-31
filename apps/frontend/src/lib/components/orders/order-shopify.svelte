<script lang="ts">
import type { OrderDetail, ShopifyOrderSync } from "@vendeya/types";
import { formatDateTime } from "#lib/utils/formatters.js";
import Facts, { type Fact } from "#lib/components/shared/facts.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";

let { order }: { order: OrderDetail } = $props();

const syncLabels: Record<ShopifyOrderSync["status"], string> = {
  pending: "Pendiente de envío",
  sending: "Enviándose",
  synced: "Sincronizado",
  failed: "Error al crear el pedido en Shopify",
};

function failure(sync: ShopifyOrderSync): Fact[] {
  const attempts = `${sync.attempts} ${sync.attempts === 1 ? "intento" : "intentos"}`;
  return [
    { label: "Error", value: sync.last_error },
    {
      label: "Reintento",
      value: `${attempts} · próximo ${formatDateTime(sync.next_attempt_at)}`,
    },
  ];
}

const facts = $derived.by<Fact[]>(() => {
  const sync = order.shopify_sync;
  return [
    {
      label: "Pedido",
      value: order.shopify_order_id && `#${order.shopify_order_id}`,
    },
    { label: "Estado", value: sync && syncLabels[sync.status] },
    ...(sync?.status === "failed" ? failure(sync) : []),
  ];
});
</script>

{#if order.shopify_order_id || order.shopify_sync}
	<RecordSection title="Shopify"><Facts {facts} /></RecordSection>
{/if}
