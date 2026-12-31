<script lang="ts">
import { type Conversation, handoverText, type Order } from "@vendeya/types";
import { businessPath } from "#lib/state/business.svelte.js";
import { waitsForPerson } from "#lib/utils/conversation.js";
import { formatPhone } from "#lib/utils/formatters.js";
import { orderLabel, orderStatusLabel } from "#lib/utils/order-status.js";

type Props = { conversation: Conversation; order: Order | null };

let { conversation, order }: Props = $props();

const reason = $derived(conversation.handover_reason);
const isWaiting = $derived(waitsForPerson(conversation));
const ad = $derived(conversation.ad_headline ?? conversation.ad_source_id);
</script>

<dl>
	{#if reason}
		<div class:waiting={isWaiting}>
			<dt>Por qué necesita a una persona</dt>
			<dd>{handoverText(reason)}</dd>
		</div>
	{/if}
	<div>
		<dt>Teléfono</dt>
		<dd><a href="tel:+{conversation.phone_number}">{formatPhone(conversation.phone_number)}</a></dd>
	</div>
	{#if order}
		<div>
			<dt>Último pedido</dt>
			<dd><a href={businessPath(`/orders/${order.id}`)}>{orderLabel(order.number)}</a> · {orderStatusLabel(order.status)}</dd>
		</div>
	{/if}
	{#if ad}
		<div>
			<dt>Llegó por un anuncio</dt>
			<dd>{ad}</dd>
		</div>
	{/if}
</dl>

<style>
	dl {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-6);
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
		font-size: var(--text-sm);
	}

	dt {
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}

	.waiting dd {
		color: var(--danger);
	}

	a {
		color: inherit;
		text-underline-offset: 0.2em;
	}
</style>
