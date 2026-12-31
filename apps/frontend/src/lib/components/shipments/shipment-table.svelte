<script lang="ts">
import type { ShipmentSummary } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import { businessPath } from "#lib/state/business.svelte.js";
import {
  formatDateTime,
  formatPhone,
  formatRecent,
} from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  orderLabel,
  orderStatusLabel,
  orderStatusTone,
} from "#lib/utils/order-status.js";
import { searchable } from "#lib/utils/search-text.js";
import type { ShipmentStage } from "./stages.js";

type Props = {
  rows: ShipmentSummary[];
  stage: ShipmentStage;
};

let { rows, stage }: Props = $props();

const lastColumn: Column<ShipmentSummary> = $derived(
  stage.id === "entregados"
    ? {
        key: "delivered_at",
        header: "Entregado",
        line: 2,
        align: "end",
        cell: deliveredCell,
      }
    : {
        key: "payment_state",
        header: "Pago",
        line: 1,
        align: "end",
        cell: paymentCell,
      },
);

/** Only the first stage mixes two statuses. */
const statusColumn: Column<ShipmentSummary>[] = $derived(
  stage.id === "preparar"
    ? [{ key: "order_status", header: "Estado", line: 2, cell: statusCell }]
    : [],
);

const columns: Column<ShipmentSummary>[] = $derived([
  { key: "order_number", header: "Pedido", line: 1, cell: orderCell },
  ...statusColumn,
  { key: "recipient_name", header: "Destinatario", line: 1, cell: personCell },
  { key: "address_line", header: "Dirección", line: 2, cell: addressCell },
  { key: "carrier", header: "Courier", cell: carrierCell },
  lastColumn,
]);

const phoneOf = (row: ShipmentSummary) =>
  row.recipient_phone ?? row.customer_phone;

function placeOf({ district, city, zone_name }: ShipmentSummary) {
  const zone = zone_name && `Zona ${zone_name}`;

  return [district, city, zone].filter(Boolean).join(", ");
}

function matches(row: ShipmentSummary, query: string) {
  const text = [
    orderLabel(row.order_number),
    row.recipient_name,
    row.customer_name,
    row.address_line,
    placeOf(row),
    row.carrier,
    row.tracking_code,
  ].join(" ");
  if (searchable(text).includes(searchable(query.trim()))) return true;

  const digits = query.replace(/\D/g, "");
  return digits.length >= 3 && (phoneOf(row) ?? "").includes(digits);
}
</script>

<DataTable
	label={stage.label}
	{rows}
	{columns}
	rowKey={(row) => row.id}
	rowHref={(row) => businessPath(`/orders/${row.order_id}`)}
	search={matches}
	searchPlaceholder="Buscar envío"
	pageSize={25}
	stack
	{empty}
/>

{#snippet orderCell(row: ShipmentSummary)}{orderLabel(row.order_number)}{/snippet}

{#snippet statusCell({ order_status }: ShipmentSummary)}
	<Badge tone={orderStatusTone(order_status)}>{orderStatusLabel(order_status)}</Badge>
{/snippet}

{#snippet personCell(row: ShipmentSummary)}
	{const phone = $derived(phoneOf(row))}
	{row.recipient_name}
	{#if phone}<span class="more phone">{formatPhone(phone)}</span>{/if}
{/snippet}

{#snippet addressCell(row: ShipmentSummary)}
	{row.address_line}
	<span class="more place">{placeOf(row)}</span>
{/snippet}

{#snippet carrierCell({ carrier, tracking_code }: ShipmentSummary)}
	{#if carrier}
		{carrier}
		{#if tracking_code}<span class="more">{tracking_code}</span>{/if}
	{:else}
		<span class="none">Sin courier</span>
	{/if}
{/snippet}

{#snippet paymentCell(row: ShipmentSummary)}
	{#if row.payment_state === "paid"}
		Pagado
	{:else}
		Debe S/ {formatCents(row.total_cents - row.paid_cents)}
	{/if}
{/snippet}

{#snippet deliveredCell({ delivered_at }: ShipmentSummary)}
	{#if delivered_at}
		<time datetime={new Date(delivered_at).toISOString()} title={formatDateTime(delivered_at)}>
			{formatRecent(delivered_at)}
		</time>
	{:else}
		–
	{/if}
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún envío coincide con “{query}”" description="Prueba con otro nombre, o búscalo en otra etapa." />
	{:else}
		<EmptyState title={stage.empty.title} description={stage.empty.description} />
	{/if}
{/snippet}

<style>
	.more {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}

	.none {
		color: var(--fg-subtle);
	}

	/* A stacked row has two lines, so it keeps the name and the address. */
	@container table (width < 40rem) {
		.more {
			display: inline;
			font-size: inherit;
		}

		.place::before {
			content: "· ";
		}

		.phone {
			display: none;
		}
	}
</style>
