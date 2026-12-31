<script lang="ts">
import type { ReportBusiness } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import { count, counted, dollars, soles } from "./amounts.js";

type Props = {
  businesses: ReportBusiness[];
  /** The period a business opens with. */
  days: number;
};

let { businesses, days }: Props = $props();

const columns: Column<ReportBusiness>[] = [
  { key: "name", header: "Negocio", line: 1, sort: true, cell: nameCell },
  {
    key: "contacts",
    header: "Escribieron",
    align: "end",
    sort: true,
    cell: contactsCell,
  },
  {
    key: "orders",
    header: "Pedidos",
    line: 2,
    align: "end",
    sort: true,
    cell: ordersCell,
  },
  {
    key: "revenueCents",
    header: "Ventas",
    line: 1,
    align: "end",
    sort: true,
    cell: salesCell,
  },
  {
    key: "aiErrors",
    header: "Errores de IA",
    align: "end",
    sort: true,
    cell: errorsCell,
  },
  {
    key: "aiCostUsd",
    header: "Gasto en IA",
    line: 2,
    align: "end",
    sort: true,
    cell: costCell,
  },
];
</script>

<DataTable
	label="Negocios"
	rows={businesses}
	{columns}
	rowKey={(business) => business.tenantId}
	rowHref={({ tenantId }) => `/dashboard/${tenantId}/reports?dias=${days}`}
	pageSize={25}
	stack
	{empty}
/>

{#snippet nameCell({ name, hasOpenAiKey }: ReportBusiness)}
	{name}
	{#if !hasOpenAiKey}<Badge tone="warning">Sin clave de OpenAI</Badge>{/if}
{/snippet}

{#snippet contactsCell({ contacts }: ReportBusiness)}{count(contacts)}{/snippet}

{#snippet ordersCell({ orders }: ReportBusiness)}
	<span class="wide">{count(orders)}</span>
	<span class="stacked">{counted(orders, "pedido", "pedidos")}</span>
{/snippet}

{#snippet salesCell({ revenueCents }: ReportBusiness)}{soles(revenueCents)}{/snippet}

{#snippet errorsCell({ aiErrors, aiCalls }: ReportBusiness)}
	<span class:failing={aiErrors > 0}>{count(aiErrors)}</span>
	<span class="calls">de {count(aiCalls)}</span>
{/snippet}

{#snippet costCell({ aiCostUsd }: ReportBusiness)}
	{dollars(aiCostUsd)}<span class="stacked"> en IA</span>
{/snippet}

{#snippet empty()}
	<EmptyState title="No hay negocios activos" />
{/snippet}

<style>
	.wide {
		display: none;
	}

	.calls {
		color: var(--fg-subtle);
	}

	.failing {
		color: var(--danger);
	}

	/* The header names the number, until the row stacks and loses it. */
	@container table (width >= 40rem) {
		.wide {
			display: inline;
		}

		.stacked {
			display: none;
		}
	}
</style>
