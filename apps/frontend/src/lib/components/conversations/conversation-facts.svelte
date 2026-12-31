<script lang="ts">
import { type Conversation, handoverText, type Order } from "@vendeya/types";
import { Avatar } from "@risinghq/ui/svelte/avatar";
import OrderStatus from "#lib/components/orders/order-status.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { waitsForPerson } from "#lib/utils/conversation.js";
import { formatPhone } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { orderLabel } from "#lib/utils/order-status.js";

type Props = {
  conversation: Conversation & { customer_name?: string | null };
  order: Order | null;
};

let { conversation, order }: Props = $props();

const phone = $derived(formatPhone(conversation.phone_number));
const name = $derived(conversation.customer_name || phone);
const reason = $derived(conversation.handover_reason);
const isWaiting = $derived(waitsForPerson(conversation));
const ad = $derived(conversation.ad_headline ?? conversation.ad_source_id);
</script>

<aside aria-label="Cliente">
	<header>
		<Avatar {name} size="lg" />
		<p>{name}</p>
	</header>

	<dl>
		{#if reason}
			<div class:waiting={isWaiting}>
				<dt>Por qué necesita a una persona</dt>
				<dd>{handoverText(reason)}</dd>
			</div>
		{/if}
		<div>
			<dt>Teléfono</dt>
			<dd><a href="tel:+{conversation.phone_number}">{phone}</a></dd>
		</div>
		{#if order}
			<div>
				<dt>Último pedido</dt>
				<dd class="order">
					<a href={businessPath(`/orders/${order.id}`)}>{orderLabel(order.number)}</a>
					<span>S/ {formatCents(order.total_cents)}</span>
					<OrderStatus status={order.status} />
				</dd>
			</div>
		{/if}
		{#if ad}
			<div>
				<dt>Llegó por un anuncio</dt>
				<dd>{ad}</dd>
			</div>
		{/if}
	</dl>
</aside>

<style>
	aside {
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
		font-size: var(--text-sm);
	}

	/* The page's bar already names the customer over a strip. */
	header {
		display: none;
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-6);
	}

	dt {
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}

	.order {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
		font-variant-numeric: tabular-nums;
	}

	.waiting dd {
		color: var(--danger);
	}

	a {
		color: inherit;
		text-underline-offset: 0.2em;
	}

	@media (min-width: 72rem) {
		aside {
			overflow-y: auto;
			padding: var(--space-5) var(--space-4);
			border-block-end: 0;
			border-inline-start: 1px solid var(--border);
		}

		header {
			display: grid;
			justify-items: center;
			gap: var(--space-2);
			margin-block-end: var(--space-5);
			font-weight: var(--weight-semibold);
			text-align: center;
		}

		dl {
			display: grid;
			gap: var(--space-4);
		}

		dt {
			margin-block-end: var(--space-1);
		}
	}
</style>
