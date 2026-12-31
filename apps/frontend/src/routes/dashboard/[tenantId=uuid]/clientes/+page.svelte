<script lang="ts">
import type { CustomerSummary } from "@vendeya/types";
import { Person } from "@risinghq/ui/svelte/avatar";
import { Button } from "@risinghq/ui/svelte/button";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { goto } from "$app/navigation";
import CustomerDialog from "#lib/components/customers/customer-dialog.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ListView } from "#lib/state/list-view.svelte.js";
import { formatPhone, pluralize } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let isCreating = $state(false);

const view = new ListView({
  loaded: () => data.view,
  addressOf: (params) => businessPath(`/clientes?${params}`),
});

const columns: Column<CustomerSummary>[] = [
  { key: "name", header: "Cliente", line: 1, cell: nameCell },
  { key: "phone", header: "Teléfono", line: 2, cell: phoneCell },
  { key: "email", header: "Correo", cell: emailCell },
  {
    key: "order_count",
    header: "Pedidos",
    line: 2,
    align: "end",
    cell: ordersCell,
  },
  {
    key: "spent_cents",
    header: "Compró",
    line: 1,
    align: "end",
    cell: spentCell,
  },
];
</script>

<Page icon="user" title="Clientes" width="list">
	{#snippet actions()}
		{#if auth.canTakeOrders}
			<Button size="sm" variant="primary" onclick={() => { isCreating = true; }}>Nuevo cliente</Button>
		{/if}
	{/snippet}

	<DataTable
		variant="flush"
		label="Clientes"
		rows={data.customers}
		{columns}
		rowKey={(customer) => customer.id}
		rowHref={(customer) => businessPath(`/clientes/${customer.id}`)}
		total={data.total}
		pageSize={data.pageSize}
		view={view.current}
		onViewChange={view.show}
		pending={view.isPending}
		search
		searchPlaceholder="Buscar por nombre o teléfono"
		stack
		{empty}
	/>
</Page>

<CustomerDialog bind:open={isCreating} onsaved={(customer) => goto(businessPath(`/clientes/${customer.id}`))} />

{#snippet nameCell({ name }: CustomerSummary)}<Person {name} />{/snippet}

{#snippet phoneCell({ phone }: CustomerSummary)}{phone ? formatPhone(phone) : "–"}{/snippet}

{#snippet emailCell({ email }: CustomerSummary)}{email ?? "–"}{/snippet}

{#snippet ordersCell({ order_count }: CustomerSummary)}
	{order_count} <span class="unit">{pluralize(order_count, "pedido", "pedidos")}</span>
{/snippet}

{#snippet spentCell({ spent_cents }: CustomerSummary)}S/ {formatCents(spent_cents)}{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún cliente coincide con “{query}”" description="Prueba con otra parte del nombre o del teléfono." />
	{:else}
		<EmptyState title="Sin clientes" description="Los clientes aparecen aquí cuando el asistente o tu equipo registra un pedido." />
	{/if}
{/snippet}

<style>
	/* The heading names the number; a stacked row on a phone has no heading. */
	@media (min-width: 48rem) {
		.unit {
			display: none;
		}
	}
</style>
