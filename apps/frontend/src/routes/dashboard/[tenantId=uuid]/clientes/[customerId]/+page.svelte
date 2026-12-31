<script lang="ts">
import type { OrderSummary } from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { Switch } from "@risinghq/ui/svelte/checkbox";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { goto, invalidateAll } from "$app/navigation";
import CustomerAddresses from "#lib/components/customers/customer-addresses.svelte";
import CustomerDialog from "#lib/components/customers/customer-dialog.svelte";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import Facts, { type Fact } from "#lib/components/shared/facts.svelte";
import Page from "#lib/components/shared/page.svelte";
import Record from "#lib/components/shared/record.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { documentTypeLabels } from "#lib/utils/customer-form.js";
import {
  formatDateTime,
  formatPhone,
  formatRecent,
  pluralize,
} from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  orderLabel,
  orderStatusLabel,
  orderStatusTone,
  paymentStateLabels,
} from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let isEditing = $state(false);

const customer = $derived(data.customer);
const canEdit = $derived(auth.canTakeOrders);
const canDelete = $derived(auth.canDeleteCustomers && data.orderCount === 0);

const facts = $derived<Fact[]>([
  { label: "Teléfono", value: customer.phone && formatPhone(customer.phone) },
  {
    label: "Correo",
    value: customer.email,
    href: `mailto:${customer.email}`,
  },
  {
    label: customer.document_type
      ? documentTypeLabels[customer.document_type]
      : "Documento",
    value: customer.document_number,
  },
  { label: "Notas", value: customer.notes },
]);

const orderColumns: Column<OrderSummary>[] = [
  { key: "number", header: "Pedido", line: 1, cell: numberCell },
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

async function setPromotions(wanted: boolean) {
  try {
    await fetchApi(`/api/campaigns/customers/${customer.id}/opt-out`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optedOut: !wanted }),
    });
    toast.success(
      wanted ? "Volverá a recibir promociones" : "Ya no recibirá promociones",
    );
  } catch {
    toast.error("No se pudo cambiar la preferencia");
  }
  // Read again after a failure too, so the switch shows what is saved.
  await invalidateAll();
}

async function remove() {
  try {
    await fetchApi(`/api/customers/${customer.id}`, { method: "DELETE" });
  } catch (error) {
    toast.error(
      error instanceof ApiError && error.status === 409
        ? "Tiene pedidos, así que se conserva"
        : "No se pudo eliminar el cliente",
    );
    return false;
  }

  toast.success("Cliente eliminado");
  await goto(businessPath("/clientes"));
  return true;
}
</script>

<Page title={customer.name} back={{ href: businessPath("/clientes"), label: "Clientes" }}>
	{#snippet actions()}
		{#if canEdit}
			<LinkButton size="sm" variant="primary" href={businessPath(`/orders/nuevo?customer=${customer.id}`)}>Nuevo pedido</LinkButton>
		{/if}
	{/snippet}

	<Record {about}>
		<RecordSection title="Pedidos" summary={data.orderCount > 0 ? `${data.orderCount} ${pluralize(data.orderCount, "pedido", "pedidos")}` : undefined}>
			{#if data.orders.length > 0}
				<DataTable
					label="Pedidos de {customer.name}"
					rows={data.orders}
					columns={orderColumns}
					rowKey={(order) => order.id}
					rowHref={(order) => businessPath(`/orders/${order.id}`)}
					pageSize={10}
					stack
				/>
			{:else}
				<p>Todavía no tiene pedidos.</p>
			{/if}
		</RecordSection>

		<CustomerAddresses customerId={customer.id} addresses={data.addresses} {canEdit} />
	</Record>
</Page>

<CustomerDialog bind:open={isEditing} {customer} onsaved={() => invalidateAll()} />

{#snippet about()}
	<RecordSection title="Datos">
		<Facts {facts} />
		{#if canEdit}
			<div class="edit"><Button size="sm" onclick={() => { isEditing = true; }}>Editar datos</Button></div>
		{/if}
	</RecordSection>

	{#if customer.phone}
		<RecordSection title="Promociones">
			<Switch checked={!data.optedOut} onCheckedChange={setPromotions} disabled={!canEdit}>Recibe mensajes promocionales</Switch>
		</RecordSection>
	{/if}

	{#if canDelete}
		<div class="delete">
			<ConfirmDialog
				action="Eliminar cliente"
				title="¿Eliminar a {customer.name}?"
				description="Se borran sus datos y sus direcciones. No se puede deshacer."
				onconfirm={remove}
			/>
		</div>
	{/if}
{/snippet}

{#snippet numberCell({ number }: OrderSummary)}{orderLabel(number)}{/snippet}

{#snippet statusCell({ status }: OrderSummary)}
	<Badge tone={orderStatusTone(status)}>{orderStatusLabel(status)}</Badge>
{/snippet}

{#snippet paymentCell(order: OrderSummary)}
	{order.status === "cancelled" ? "–" : paymentStateLabels[order.payment_state]}
{/snippet}

{#snippet totalCell({ total_cents }: OrderSummary)}S/ {formatCents(total_cents)}{/snippet}

{#snippet dateCell({ created_at }: OrderSummary)}
	<time datetime={new Date(created_at).toISOString()} title={formatDateTime(created_at)}>{formatRecent(created_at)}</time>
{/snippet}

<style>
	p {
		color: var(--fg-muted);
	}

	.edit {
		margin-block-start: var(--space-3);
	}

	/* The quiet button has no edge, so its text lines up with the column. */
	.delete {
		margin-inline-start: calc(var(--space-3) * -1);
	}
</style>
