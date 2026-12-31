<script lang="ts">
import type { OrderDetail, PaymentMethod } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDateTime } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import {
  paymentStatusLabels,
  paymentStatusTone,
} from "#lib/utils/order-status.js";
import PayLink from "./pay-link.svelte";
import PaymentDialog, { type NewPayment } from "./payment-dialog.svelte";

type Props = {
  order: OrderDetail;
  methods: PaymentMethod[];
  onadd: (payment: NewPayment) => Promise<boolean>;
  ondecide: (
    paymentId: string,
    action: "confirm" | "reject",
  ) => Promise<unknown>;
};

let { order, methods, onadd, ondecide }: Props = $props();

const isOpenOrder = $derived(order.status !== "cancelled");
const balance = $derived(order.total_cents - order.paid_cents);
/** Already paid but not yet confirmed. */
const waiting = $derived(
  order.payments
    .filter((payment) => payment.status === "pending")
    .reduce((sum, payment) => sum + payment.amount_cents, 0),
);
const canPay = $derived(auth.canTakeOrders && isOpenOrder && balance > 0);
const canDecide = $derived(auth.canDecideMoney && isOpenOrder);
</script>

{#if order.payments.length === 0}
	<p>Aún no hay pagos registrados.</p>
{:else}
	<ul>
		{#each order.payments as payment (payment.id)}
			<li>
				<div class="payment">
					S/ {formatCents(payment.amount_cents)} · {payment.method_name}
					<small>{formatDateTime(payment.created_at)}{#if payment.reference}&nbsp;· {payment.reference}{/if}</small>
				</div>
				{#if payment.status === "pending" && canDecide}
					<div class="decision">
						<Button size="sm" variant="secondary" onclick={() => ondecide(payment.id, "confirm")}>Confirmar</Button>
						<Button size="sm" variant="ghost" onclick={() => ondecide(payment.id, "reject")}>Rechazar</Button>
					</div>
				{:else}
					<Badge tone={paymentStatusTone(payment.status)}>{paymentStatusLabels[payment.status]}</Badge>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

{#if canPay}
	<div class="actions">
		{#if methods.length > 0}
			<PaymentDialog owedCents={balance - waiting} {methods} onsave={onadd} />
		{:else if auth.isAdmin}
			<a href={businessPath("/admin/orders")}>Agrega un método de pago</a>
		{:else}
			<p>Un administrador debe agregar un método de pago.</p>
		{/if}
		<PayLink orderId={order.id} />
	</div>
{/if}

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		padding-block: var(--space-2);
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	.payment {
		flex: 1 1 12rem;
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	.decision {
		display: flex;
		gap: var(--space-2);
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	p {
		color: var(--fg-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin-block-start: var(--space-3);
	}
</style>
