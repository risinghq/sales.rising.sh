<script lang="ts" module>
import type { OrderSummary } from "@vendeya/types";

/** What the list shows of an order. */
export type OrderRow = Pick<
  OrderSummary,
  | "id"
  | "number"
  | "customer_name"
  | "status"
  | "payment_state"
  | "paid_cents"
  | "total_cents"
  | "created_at"
>;
</script>

<script lang="ts">
import { Person } from "@risinghq/ui/svelte/avatar";
import {
  type Column,
  DataTable,
  type DataTableProps,
} from "@risinghq/ui/svelte/data-table";
import { formatDateTime, formatRecent } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { orderLabel } from "#lib/utils/order-status.js";
import OrderStatus from "./order-status.svelte";

/** The table's own options: its links, search, pages and empty state. */
type Props = Omit<
  DataTableProps<OrderRow>,
  "columns" | "label" | "rowKey" | "stack" | "variant"
>;

let props: Props = $props();

const columns: Column<OrderRow>[] = [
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

<DataTable
	variant="flush"
	label="Pedidos"
	{columns}
	rowKey={(order) => order.id}
	stack
	{...props}
/>

{#snippet customerCell(order: OrderRow)}<Person name={order.customer_name} />{/snippet}

{#snippet numberCell(order: OrderRow)}{orderLabel(order.number)}{/snippet}

{#snippet statusCell(order: OrderRow)}
	<OrderStatus status={order.status} />
{/snippet}

{#snippet paymentCell(order: OrderRow)}
	{#if order.payment_state === "paid"}
		Pagado
	{:else if order.status === "cancelled"}
		–
	{:else}
		Debe S/ {formatCents(order.total_cents - order.paid_cents)}
	{/if}
{/snippet}

{#snippet totalCell(order: OrderRow)}S/ {formatCents(order.total_cents)}{/snippet}

{#snippet dateCell(order: OrderRow)}
	<time datetime={new Date(order.created_at).toISOString()} title={formatDateTime(order.created_at)}>
		{formatRecent(order.created_at)}
	</time>
{/snippet}
