<script lang="ts">
import { Badge } from "@risinghq/ui/svelte/elements";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import type { TableView } from "@risinghq/ui/table-view";
import { onDestroy } from "svelte";
import { goto } from "$app/navigation";
import OrderQueues from "#lib/components/orders/order-queues.svelte";
import Page from "#lib/components/shared/page.svelte";
import Button from "#lib/components/ui/button.svelte";
import EmptyState from "#lib/components/ui/empty-state.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDateTime, formatRecent } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  orderLabel,
  orderStatusLabel,
  orderStatusTone,
} from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

type Order = PageData["orders"][number];

const TYPING_PAUSE_MS = 250;

let { data }: { data: PageData } = $props();

// What the seller asked for while its page loads. The address holds the rest.
let asked = $state.raw<TableView | null>(null);
let typingPause: ReturnType<typeof setTimeout> | undefined;

const view = $derived<TableView>(
  asked ?? { page: data.view.page, query: data.view.search },
);

const columns: Column<Order>[] = [
  { key: "number", header: "Pedido", line: 1, cell: numberCell },
  { key: "customer_name", header: "Cliente", line: 1 },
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

function addressOf({ page, query }: TableView): string {
  const params = new URLSearchParams();
  if (data.view.queue) params.set("queue", data.view.queue);
  if (query.trim()) params.set("search", query.trim());
  if (page > 1) params.set("page", String(page));

  return businessPath(params.size > 0 ? `/orders?${params}` : "/orders");
}

function show(next: TableView) {
  const isTyping = next.query !== view.query;
  asked = next;
  clearTimeout(typingPause);
  typingPause = setTimeout(
    () => open(next, isTyping),
    isTyping ? TYPING_PAUSE_MS : 0,
  );
}

async function open(next: TableView, isTyping: boolean) {
  await goto(addressOf(next), {
    replace: isTyping,
    reset: false,
  });
  if (!isTyping) document.getElementById("main")?.scrollTo({ top: 0 });
  if (asked === next) asked = null;
}

onDestroy(() => clearTimeout(typingPause));
</script>

<Page title="Pedidos">
	{#snippet actions()}
		{#if auth.canTakeOrders}
			<Button size="sm" href={businessPath("/orders/nuevo")}>Nuevo pedido</Button>
		{/if}
	{/snippet}

	<OrderQueues current={data.view.queue} counts={data.counts} />

	<DataTable
		label="Pedidos"
		rows={data.orders}
		{columns}
		rowKey={(order) => order.id}
		rowHref={(order) => businessPath(`/orders/${order.id}`)}
		total={data.total}
		pageSize={data.pageSize}
		{view}
		onViewChange={show}
		pending={asked !== null}
		search
		searchPlaceholder="Buscar por cliente o número"
		stack
		{empty}
	/>
</Page>

{#snippet numberCell(order: Order)}{orderLabel(order.number)}{/snippet}

{#snippet statusCell(order: Order)}
	<Badge tone={orderStatusTone(order.status)}>{orderStatusLabel(order.status)}</Badge>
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
