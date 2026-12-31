<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Person } from "@risinghq/ui/svelte/avatar";
import OrderStatus from "#lib/components/orders/order-status.svelte";
import OrderQueues from "#lib/components/orders/order-queues.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ListView } from "#lib/state/list-view.svelte.js";
import { formatDateTime, formatRecent } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { orderLabel } from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

type Order = PageData["orders"][number];

let { data }: { data: PageData } = $props();

const view = new ListView({
  loaded: () => data.view,
  addressOf(params) {
    if (data.view.queue) params.set("queue", data.view.queue);
    return businessPath(`/orders?${params}`);
  },
});

const columns: Column<Order>[] = [
  { key: "number", header: "Pedido", line: 1, cell: numberCell },
  { key: "customer_name", header: "Cliente", line: 1, cell: customerCell },
  { key: "status", header: "Estado", line: 2, cell: statusCell },
  { key: "payment_state", header: "Pago", line: 2, cell: paymentCell },
  {
    key: "total_cents",
    header: "Total",
    line: 1,
    align: "end",
    cell: totalCell,
  },
  {
    key: "created_at",
    header: "Creado",
    line: 2,
    align: "end",
    cell: dateCell,
  },
];
</script>

<Page icon="bag" title="Pedidos" width="list">
	{#snippet actions()}
		{#if auth.canTakeOrders}
			<LinkButton size="sm" variant="primary" href={businessPath("/orders/nuevo")}>Nuevo pedido</LinkButton>
		{/if}
	{/snippet}

	<DataTable
		variant="flush"
		label="Pedidos"
		{views}
		rows={data.orders}
		{columns}
		rowKey={(order) => order.id}
		rowHref={(order) => businessPath(`/orders/${order.id}`)}
		total={data.total}
		pageSize={data.pageSize}
		view={view.current}
		onViewChange={view.show}
		pending={view.isPending}
		search
		searchPlaceholder="Buscar por cliente o número"
		stack
		{empty}
	/>
</Page>

{#snippet views()}<OrderQueues current={data.view.queue} counts={data.counts} />{/snippet}

{#snippet customerCell(order: Order)}<Person name={order.customer_name} />{/snippet}

{#snippet numberCell(order: Order)}{orderLabel(order.number)}{/snippet}

{#snippet statusCell(order: Order)}
	<OrderStatus status={order.status} />
{/snippet}

{#snippet paymentCell(order: Order)}
	{#if order.payment_state === "paid"}
		Pagado
	{:else if order.status === "cancelled"}
		–
	{:else}
		Debe S/ {formatCents(order.total_cents - order.paid_cents)}
	{/if}
{/snippet}

{#snippet totalCell(order: Order)}S/ {formatCents(order.total_cents)}{/snippet}

{#snippet dateCell(order: Order)}
	<time datetime={new Date(order.created_at).toISOString()} title={formatDateTime(order.created_at)}>
		{formatRecent(order.created_at)}
	</time>
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún pedido coincide con “{query}”" description="Prueba con otro nombre o con el número del pedido." />
	{:else if data.view.queue}
		<EmptyState title="Nada pendiente aquí" description="Cuando un pedido espere este paso, aparecerá en esta lista." />
	{:else}
		<EmptyState title="Sin pedidos" description="Los pedidos aparecen aquí cuando el asistente o tu equipo los registra." />
	{/if}
{/snippet}
