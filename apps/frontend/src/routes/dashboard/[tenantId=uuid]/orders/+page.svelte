<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import OrderQueues from "#lib/components/orders/order-queues.svelte";
import OrderTable from "#lib/components/orders/order-table.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ListView } from "#lib/state/list-view.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const view = new ListView({
  loaded: () => data.view,
  addressOf(params) {
    if (data.view.queue) params.set("queue", data.view.queue);
    return businessPath(`/orders?${params}`);
  },
});
</script>

<Page icon="bag" title="Pedidos" width="list">
	{#snippet actions()}
		{#if auth.canTakeOrders}
			<LinkButton size="sm" variant="primary" href={businessPath("/orders/nuevo")}>Nuevo pedido</LinkButton>
		{/if}
	{/snippet}

	<OrderTable
		{views}
		rows={data.orders}
		rowHref={(order) => businessPath(`/orders/${order.id}`)}
		total={data.total}
		pageSize={data.pageSize}
		view={view.current}
		onViewChange={view.show}
		pending={view.isPending}
		search
		searchPlaceholder="Buscar por cliente o número"
		{empty}
	/>
</Page>

{#snippet views()}<OrderQueues current={data.view.queue} counts={data.counts} />{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún pedido coincide con “{query}”" description="Prueba con otro nombre o con el número del pedido." />
	{:else if data.view.queue}
		<EmptyState title="Nada pendiente aquí" description="Cuando un pedido espere este paso, aparecerá en esta lista." />
	{:else}
		<EmptyState title="Sin pedidos" description="Los pedidos aparecen aquí cuando el asistente o tu equipo los registra." />
	{/if}
{/snippet}
