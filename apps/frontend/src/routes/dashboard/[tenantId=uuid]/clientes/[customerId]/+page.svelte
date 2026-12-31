<script lang="ts">
import { businessPath } from "#lib/state/business.svelte.js";
import type { Customer, OrderSummary } from "@vendeya/types";
import { goto, invalidateAll } from "$app/navigation";
import CustomerAddresses from "#lib/components/orders/customer-addresses.svelte";
import CustomerFields from "#lib/components/orders/customer-fields.svelte";
import Page from "#lib/components/shared/page.svelte";
import { Badge } from "@risinghq/ui/svelte/elements";
import Button from "#lib/components/ui/button.svelte";
import DataTable from "#lib/components/ui/data-table.svelte";
import SectionShell from "#lib/components/ui/section-shell.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { toast } from "@risinghq/ui/svelte/toast";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import {
  customerBody,
  customerForm,
  customerFormProblems,
} from "#lib/utils/customer-form.js";
import { formatDateTime } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  orderLabel,
  orderStatusLabel,
  orderStatusTone,
  paymentStateLabels,
  paymentStateTone,
} from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let form = $state(customerForm());
let errors = $state<ReturnType<typeof customerFormProblems>>({});
let isSaving = $state(false);

// A save or another customer reloads `data`; the form follows it.
$effect.pre(() => {
  form = customerForm(data.customer);
  errors = {};
});

const customer = $derived(data.customer);
const canEdit = $derived(auth.canTakeOrders);

const orderColumns = [
  { header: "Pedido", cell: numberCell },
  { header: "Total", align: "right" as const, cell: totalCell },
  { header: "Pago", cell: paymentCell },
  { header: "Estado", cell: statusCell },
  { header: "Fecha", cell: dateCell },
];

async function save(customer: Customer) {
  errors = customerFormProblems(form);
  if (Object.keys(errors).length > 0) return;
  isSaving = true;
  try {
    await fetchApi<Customer>(`/api/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customerBody(form)),
    });
    await invalidateAll();
    toast.success("Cliente actualizado");
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      errors = { phone: "Otro cliente ya tiene este teléfono" };
    else toast.error("No se pudo guardar el cliente");
  } finally {
    isSaving = false;
  }
}

let optedOut = $state(data.optedOut);
$effect.pre(() => {
  optedOut = data.optedOut;
});

async function setOptOut(customer: Customer, value: boolean) {
  try {
    await fetchApi(`/api/campaigns/customers/${customer.id}/opt-out`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optedOut: value }),
    });
    optedOut = value;
    toast.success(
      value
        ? "No recibirá mensajes promocionales"
        : "Volverá a recibir mensajes promocionales",
    );
  } catch {
    toast.error("No se pudo cambiar la preferencia");
  }
}

async function remove(customer: Customer) {
  if (!confirm(`¿Eliminar a ${customer.name} y sus direcciones?`)) return;
  isSaving = true;
  try {
    await fetchApi(`/api/customers/${customer.id}`, { method: "DELETE" });
    toast.success("Cliente eliminado");
    await goto(businessPath("/clientes"));
  } catch (error) {
    toast.error(
      error instanceof ApiError && error.status === 409
        ? "Tiene pedidos, así que se conserva"
        : "No se pudo eliminar el cliente",
    );
  } finally {
    isSaving = false;
  }
}
</script>

<Page
	title={customer.name}
	back={{ href: businessPath("/clientes"), label: "Clientes" }}
>
	{#snippet actions()}
		{#if auth.canDeleteCustomers && data.orders.length === 0}
			<Button variant="ghost" size="sm" onclick={() => remove(customer)} disabled={isSaving}>Eliminar</Button>
		{/if}
		{#if canEdit}
			<Button size="sm" href="{businessPath()}/orders/nuevo?customer={customer.id}">Nuevo pedido</Button>
		{/if}
	{/snippet}

	{#if customer.phone}
		<label class="mb-4 flex items-center gap-2 text-sm text-fg">
			<input
				type="checkbox"
				checked={optedOut}
				disabled={!canEdit}
				onchange={(e) => setOptOut(customer, e.currentTarget.checked)}
			/>
			Sin mensajes promocionales (baja de marketing)
		</label>
	{/if}

	<div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
		<div class="flex flex-col gap-4 lg:col-span-2">
			<SectionShell title="Pedidos" description="Lo que compró, del más reciente al más antiguo.">
				{#if data.orders.length > 0}
					<DataTable data={data.orders} columns={orderColumns} keyField="id" onRowClick={(o) => goto(`${businessPath()}/orders/${o.id}`)} />
				{:else}
					<p class="px-4 py-3 text-sm text-fg-muted">Todavía no tiene pedidos.</p>
				{/if}
			</SectionShell>

			<CustomerAddresses customerId={customer.id} addresses={data.addresses} {canEdit} />
		</div>

		<SectionShell title="Datos">
			<form
				class="p-4"
				onsubmit={(event) => {
					event.preventDefault();
					void save(customer);
				}}
			>
				<CustomerFields bind:form {errors} disabled={!canEdit || isSaving} />
				{#if canEdit}
					<Button type="submit" disabled={isSaving}>{isSaving ? "Guardando…" : "Guardar"}</Button>
				{/if}
			</form>
		</SectionShell>
	</div>
</Page>

{#snippet numberCell(o: OrderSummary)}
	<a href="{businessPath()}/orders/{o.id}" class="font-mono whitespace-nowrap text-fg hover:underline">{orderLabel(o.number)}</a>
{/snippet}

{#snippet totalCell(o: OrderSummary)}
	<span class="whitespace-nowrap tabular-nums">S/ {formatCents(o.total_cents)}</span>
{/snippet}

{#snippet paymentCell(o: OrderSummary)}
	<Badge tone={paymentStateTone(o.payment_state)}>{paymentStateLabels[o.payment_state]}</Badge>
{/snippet}

{#snippet statusCell(o: OrderSummary)}
	<Badge tone={orderStatusTone(o.status)}>{orderStatusLabel(o.status)}</Badge>
{/snippet}

{#snippet dateCell(o: OrderSummary)}
	<span class="text-sm text-fg-muted tabular-nums">{formatDateTime(o.created_at)}</span>
{/snippet}
