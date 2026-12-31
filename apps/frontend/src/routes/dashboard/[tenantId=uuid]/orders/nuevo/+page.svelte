<script lang="ts">
import type {
  Customer,
  CustomerAddress,
  OrderDetail,
  StockRow,
} from "@vendeya/types";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { TextareaField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { goto } from "$app/navigation";
import CustomerPicker from "#lib/components/customers/customer-picker.svelte";
import DraftDelivery from "#lib/components/orders/draft-delivery.svelte";
import DraftLines from "#lib/components/orders/draft-lines.svelte";
import DraftSummary from "#lib/components/orders/draft-summary.svelte";
import ProductPicker from "#lib/components/orders/product-picker.svelte";
import Page from "#lib/components/shared/page.svelte";
import Record from "#lib/components/shared/record.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import {
  addVariant,
  draftDiscounts,
  draftProblems,
  draftTotals,
  emptyDraft,
  orderBody,
  withAvailability,
} from "#lib/utils/order-draft.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

/** The page edits its own copy of what the loader read. */
function loaded() {
  return {
    draft: {
      ...emptyDraft(data.customer?.id ?? null),
      locationId:
        data.locations.length > 1 ? (data.locations[0]?.id ?? "") : "",
    },
    customer: data.customer,
    addresses: data.addresses,
    stock: data.stock,
  };
}

const start = loaded();
let draft = $state(start.draft);
let customer = $state<Customer | null>(start.customer);
let addresses = $state<CustomerAddress[]>(start.addresses);
let stock = $state<StockRow[]>(start.stock);
let hasTried = $state(false);
let isSaving = $state(false);

const totals = $derived(draftTotals(draft, data.zones, data.promotions));
const problems = $derived(draftProblems(draft, data.zones));
const locationOptions = $derived(
  data.locations.map(({ id, name }) => ({ value: id, label: name })),
);

async function selectCustomer(next: Customer | null) {
  customer = next;
  addresses = [];
  draft.customerId = next?.id ?? null;
  // An address belongs to the customer it was written for.
  draft.address = emptyDraft().address;
  if (!next) return;

  try {
    const saved = await fetchApi<CustomerAddress[]>(
      `/api/customers/${next.id}/addresses`,
    );
    if (customer?.id === next.id) addresses = saved;
  } catch {
    toast.error("No se pudieron leer sus direcciones");
  }
}

async function changeLocation(id: string | null) {
  if (!id) return;

  const previous = draft.locationId;
  draft.locationId = id;
  try {
    const rows = await fetchApi<StockRow[]>(
      `/api/stock?location_id=${encodeURIComponent(id)}`,
    );
    if (draft.locationId !== id) return;

    stock = rows;
    draft.lines = withAvailability(draft.lines, rows);
  } catch {
    // The stock on screen is still the previous location's.
    if (draft.locationId === id) draft.locationId = previous;
    toast.error("No se pudo leer el stock de ese local");
  }
}

function failureText(error: unknown) {
  if (error instanceof ApiError && error.status === 409)
    return "No hay stock suficiente. Revisa las cantidades.";
  if (error instanceof ApiError && error.status === 400) return error.message;
  return "No se pudo registrar el pedido";
}

async function submit() {
  hasTried = true;
  if (isSaving || problems.length > 0) return;

  isSaving = true;
  try {
    const order = await fetchApi<OrderDetail>("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderBody(draft, data.zones)),
    });
    toast.success("Pedido registrado");
    await goto(businessPath(`/orders/${order.id}`));
  } catch (error) {
    toast.error(failureText(error));
  } finally {
    isSaving = false;
  }
}
</script>

<Page title="Nuevo pedido" back={{ href: businessPath("/orders"), label: "Pedidos" }}>
	{#if auth.canTakeOrders}
		<Record {about}>
			<RecordSection title="Cliente">
				<CustomerPicker {customer} onselect={selectCustomer} />
			</RecordSection>

			<RecordSection title="Productos">
				<div class="products">
					{#if locationOptions.length > 1}
						<Select label="Sale de" options={locationOptions} value={draft.locationId} onValueChange={changeLocation} />
					{/if}
					<ProductPicker rows={stock} onadd={(row) => { draft.lines = addVariant(draft.lines, row); }} />
					{#if draft.lines.length > 0}
						<DraftLines bind:lines={draft.lines} discounts={draftDiscounts(draft.lines, data.promotions)} />
					{/if}
				</div>
			</RecordSection>

			<RecordSection title="Entrega">
				<DraftDelivery bind:draft zones={data.zones} {addresses} />
			</RecordSection>

			<TextareaField label="Notas (opcional)" bind:value={draft.notes} rows={3} placeholder="Lo que el equipo debe saber del pedido" />
		</Record>
	{:else}
		<EmptyState title="Sin permiso" description="Tu rol no puede registrar pedidos. Pídeselo a quien administra el negocio." />
	{/if}
</Page>

{#snippet about()}
	<DraftSummary {totals} problems={hasTried ? problems : []} {isSaving} onsubmit={submit} />
{/snippet}

<style>
	.products {
		display: grid;
		gap: var(--space-4);
	}
</style>
