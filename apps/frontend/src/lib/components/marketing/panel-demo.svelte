<script lang="ts">
import { Tabs } from "@risinghq/ui/svelte/disclosure";
import type { DemoMessage } from "@vendeya/types";
import type { Snippet } from "svelte";
import ProductTable from "#lib/components/catalog/product-table.svelte";
import ConversationItem from "#lib/components/conversations/conversation-item.svelte";
import MessageThread from "#lib/components/conversations/message-thread.svelte";
import OrderTable from "#lib/components/orders/order-table.svelte";
import NavIcon from "#lib/components/shared/nav-icon.svelte";
import type { IconName } from "#lib/components/ui/icon.svelte";
import {
  type DemoSale,
  SAMPLE_OPENING,
  SAMPLE_PRODUCTS,
  sampleChats,
  sampleOrders,
} from "#lib/marketing/sample-shop.js";

type Props = {
  /** What the visitor said in the chat above, or null before they write. */
  chat: DemoMessage[] | null;
  order: DemoSale | null;
};

let { chat, order }: Props = $props();

let phone = $state<string>();

const orders = $derived(sampleOrders(order));
const chats = $derived(sampleChats(chat ?? SAMPLE_OPENING));
const open = $derived(
  chats.find(({ conversation }) => conversation.phone_number === phone) ??
    chats[0]!,
);
</script>

<!-- The panel's own parts over a sample shop, with the visitor's sale in it. -->
<div class="demo">
	<Tabs
		label="Partes del panel"
		variant="steps"
		interval={7000}
		resume
		items={[
			{
				value: "pedidos",
				label: "Pedidos",
				description: "Qué falta confirmar, cobrar y despachar, en una sola lista.",
				content: ordersPage,
			},
			{
				value: "conversaciones",
				label: "Conversaciones",
				description: "Lee cada chat mientras ocurre. En rojo, los que te esperan a ti.",
				content: chatsPage,
			},
			{
				value: "catalogo",
				label: "Catálogo",
				description: "Cambias un precio o el stock y el asistente ya responde con eso.",
				content: catalogPage,
			},
		]}
	/>
</div>

{#snippet sheet(icon: IconName, title: string, body: Snippet)}
	<div class="sheet">
		<p class="bar"><NavIcon name={icon} />{title}</p>
		{@render body()}
	</div>
{/snippet}

{#snippet ordersPage()}{@render sheet("bag", "Pedidos", orderList)}{/snippet}
{#snippet chatsPage()}{@render sheet("chat", "Conversaciones", inbox)}{/snippet}
{#snippet catalogPage()}{@render sheet("box", "Catálogo", productList)}{/snippet}

{#snippet orderList()}
	<div class="list" class:has-new={order}><OrderTable rows={orders} /></div>
{/snippet}

{#snippet productList()}
	<div class="list"><ProductTable products={SAMPLE_PRODUCTS} /></div>
{/snippet}

{#snippet inbox()}
	<div class="inbox">
		<div class="people">
			{#each chats as { conversation } (conversation.phone_number)}
				<ConversationItem
					{conversation}
					isSelected={conversation === open.conversation}
					href="#panel"
					onclick={(event) => {
						event.preventDefault();
						phone = conversation.phone_number;
					}}
				/>
			{/each}
		</div>
		<div class="thread"><MessageThread messages={open.messages} /></div>
	</div>
{/snippet}

<style>
	.demo {
		container-type: inline-size;
		--tabs-list-size: 17rem;
		--tabs-step-weight: 500;
		--tabs-description-weight: 400;
	}

	.sheet {
		display: grid;
		grid-template: auto minmax(0, 1fr) / minmax(0, 1fr);
		height: 31rem;
		overflow: hidden;
		border-radius: var(--radius-lg);
		background: var(--surface);
		box-shadow:
			0 0 0 1px var(--border),
			0 20px 48px -16px rgb(0 0 0 / 18%);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
		font-size: var(--text-sm);
		font-weight: 500;
	}

	.list {
		overflow-y: auto;
	}

	/* The visitor's own order, so they find it among the others. */
	.has-new :global(tbody tr:first-child) {
		background: color-mix(in oklab, var(--accent) 9%, transparent);
	}

	.inbox {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		min-height: 0;
	}

	.people {
		display: grid;
		align-content: start;
		padding: var(--space-2);
		border-block-end: 1px solid var(--border);
	}

	.thread {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	@container (width >= 56rem) {
		.sheet {
			height: 26rem;
		}

		.inbox {
			grid-template: minmax(0, 1fr) / 15rem minmax(0, 1fr);
		}

		.people {
			border-block-end: 0;
			border-inline-end: 1px solid var(--border);
		}
	}
</style>
