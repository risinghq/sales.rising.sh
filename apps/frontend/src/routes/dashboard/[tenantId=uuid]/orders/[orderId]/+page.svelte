<script lang="ts">
import { ORDER_TRANSITIONS, type OrderStatus } from "@vendeya/types";
import { Note } from "@risinghq/ui/svelte/elements";
import { invalidateAll } from "$app/navigation";
import CancelOrder from "#lib/components/orders/cancel-order.svelte";
import Facts, { type Fact } from "#lib/components/orders/facts.svelte";
import OrderLines from "#lib/components/orders/order-lines.svelte";
import OrderMoves from "#lib/components/orders/order-moves.svelte";
import OrderPayments from "#lib/components/orders/order-payments.svelte";
import OrderProgress from "#lib/components/orders/order-progress.svelte";
import OrderShopify from "#lib/components/orders/order-shopify.svelte";
import RecordSection from "#lib/components/orders/record-section.svelte";
import Page from "#lib/components/shared/page.svelte";
import { Badge } from "@risinghq/ui/svelte/elements";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { toast } from "@risinghq/ui/svelte/toast";
import { fetchApi } from "#lib/utils/api.js";
import { formatDateTime, formatPhone } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  orderLabel,
  orderStatusLabel,
  paymentStateLabels,
  paymentStateTone,
} from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const order = $derived(data.order);

/** The usual next step comes last: sending it, unless it is a pickup. */
const moves = $derived.by<OrderStatus[]>(() => {
  if (!auth.canFulfilOrders) return [];

  const forward = ORDER_TRANSITIONS[order.status].filter(
    (to) => to !== "cancelled",
  );
  return order.shipment ? forward.toReversed() : forward;
});
const canCancel = $derived(
  auth.canDecideMoney && ORDER_TRANSITIONS[order.status].includes("cancelled"),
);

const customer = $derived<Fact[]>([
  {
    label: "Nombre",
    value: order.customer.name,
    href: businessPath(`/clientes/${order.customer.id}`),
  },
  {
    label: "Teléfono",
    value: order.customer.phone && formatPhone(order.customer.phone),
  },
  {
    label: (order.customer.document_type ?? "Documento").toUpperCase(),
    value: order.customer.document_number,
  },
  {
    label: "Chat",
    value:
      order.customer.phone && order.channel_account_id
        ? "Abrir conversación"
        : null,
    href: businessPath(
      `/conversations/${order.customer.phone}?channel=${order.channel_account_id}`,
    ),
  },
]);

const delivery = $derived.by<Fact[]>(() => {
  const shipment = order.shipment;
  if (!shipment) return [{ label: "Forma", value: "Recojo en tienda" }];

  const joined = (parts: (string | null)[], between: string) =>
    parts.filter(Boolean).join(between);
  return [
    {
      label: "Dirección",
      value: joined(
        [shipment.address_line, shipment.district, shipment.city],
        ", ",
      ),
    },
    { label: "Referencia", value: shipment.reference },
    { label: "Zona", value: shipment.zone_name },
    { label: "Recibe", value: shipment.recipient_name },
    {
      label: "Teléfono",
      value: shipment.recipient_phone && formatPhone(shipment.recipient_phone),
    },
    {
      label: "Transporte",
      value: joined([shipment.carrier, shipment.tracking_code], " · "),
    },
  ];
});

const record = $derived<Fact[]>([
  { label: "Creado", value: formatDateTime(order.created_at) },
  {
    label: "Por",
    value:
      order.source === "assistant"
        ? "Asistente"
        : (order.created_by_name ?? "Usuario eliminado"),
  },
  { label: "Actualizado", value: formatDateTime(order.updated_at) },
  { label: "Notas", value: order.notes },
]);

async function act(path: string, body: object, done: string) {
  try {
    await fetchApi(`/api/orders/${order.id}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    toast.error((error as Error).message);
    return false;
  }

  toast.success(done);
  await invalidateAll();
  return true;
}

function move(to: OrderStatus) {
  return act(
    "/transition",
    { status: to },
    `Pedido ${orderStatusLabel(to).toLowerCase()}`,
  );
}

function decide(paymentId: string, action: "confirm" | "reject") {
  return act(
    `/payments/${paymentId}/${action}`,
    {},
    action === "confirm" ? "Pago confirmado" : "Pago rechazado",
  );
}
</script>

<Page
	title={orderLabel(order.number)}
	back={{ href: businessPath("/orders"), label: "Pedidos" }}
>
	{#snippet actions()}
		<Badge tone={paymentStateTone(order.payment_state)}>{paymentStateLabels[order.payment_state]}</Badge>
		{#if moves.length > 0}
			<OrderMoves status={order.status} {moves} onmove={move} />
		{/if}
	{/snippet}

	<div class="record" data-has-moves={moves.length > 0 || undefined}>
		<div class="progress">
			{#if order.status === "cancelled"}
				<Note title="Pedido cancelado">Las unidades reservadas volvieron al stock.</Note>
			{:else}
				<OrderProgress status={order.status} isPickup={!order.shipment} />
			{/if}
		</div>

		<div class="work">
			<RecordSection title="Productos">
				<OrderLines {order} />
			</RecordSection>
			<RecordSection
				title="Pagos"
				summary="Pagado S/ {formatCents(order.paid_cents)} de S/ {formatCents(order.total_cents)}"
			>
				<OrderPayments
					{order}
					methods={data.methods}
					onadd={(payment) => act("/payments", payment, "Pago registrado")}
					ondecide={decide}
				/>
			</RecordSection>
		</div>

		<div class="about">
			<RecordSection title="Cliente"><Facts facts={customer} /></RecordSection>
			<RecordSection title="Entrega"><Facts facts={delivery} /></RecordSection>
			<OrderShopify {order} />
			<RecordSection title="Registro"><Facts facts={record} /></RecordSection>
			{#if canCancel}
				<CancelOrder oncancel={() => move("cancelled")} />
			{/if}
		</div>
	</div>
</Page>

<style>
	.record {
		display: grid;
		gap: var(--space-8);
		max-width: 64rem;
	}

	.work,
	.about {
		display: grid;
		align-content: start;
		gap: var(--space-8);
		min-width: 0;
	}

	@media (min-width: 64rem) {
		.record {
			grid-template-columns: minmax(0, 1fr) 20rem;
			column-gap: var(--space-12);
		}

		.progress {
			grid-column: 1 / -1;
		}
	}

	/* Room for the next step, which is fixed over the page's end. */
	@media (max-width: 47.99rem) {
		.record[data-has-moves] {
			padding-block-end: 5rem;
		}
	}
</style>
