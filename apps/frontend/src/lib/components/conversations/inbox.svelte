<script lang="ts">
import type { ConversationListItem } from "@vendeya/types";
import type { Snippet } from "svelte";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { Input } from "@risinghq/ui/svelte/field";
import { businessPath } from "#lib/state/business.svelte.js";
import { refreshWhileVisible } from "#lib/state/refresh.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import {
  channelQueryOf,
  conversationKey,
  waitsForPerson,
} from "#lib/utils/conversation.js";
import { formatPhone } from "#lib/utils/formatters.js";
import { searchable } from "#lib/utils/search-text.js";
import ConversationItem from "./conversation-item.svelte";

type Props = {
  conversations: ConversationListItem[];
  /** The key of the conversation on show. Without one, a phone shows only the list. */
  selected?: string;
  children: Snippet;
};

let { conversations, selected, children }: Props = $props();

// The API answers with at most this many, newest first.
const LIST_LIMIT = 100;

// The page's data, replaced by each refresh until the page loads again.
let current = $derived(conversations);
let query = $state("");
let queue = $state("all");

const waiting = $derived(current.filter(waitsForPerson));
const queues = $derived([
  { value: "all", label: "Todas" },
  {
    value: "waiting",
    label: waiting.length > 0 ? `Por atender ${waiting.length}` : "Por atender",
  },
]);
const shown = $derived(
  (queue === "waiting" ? waiting : current).filter(
    ({ customer_name, phone_number }) =>
      searchable(
        `${customer_name ?? ""} ${phone_number} ${formatPhone(phone_number)}`,
      ).includes(searchable(query.trim())),
  ),
);

refreshWhileVisible(async () => {
  current = await fetchApi<ConversationListItem[]>("/api/conversations");
});
</script>

{#if conversations.length === 0 && !selected}
	<div class="none">
		<EmptyState
			title="Todavía no hay conversaciones"
			description="Cuando un cliente escriba a uno de tus números, aparecerá aquí. Mientras tanto, conversa con el asistente como si fueras un cliente."
		>
			{#snippet actions()}
				<LinkButton href={businessPath("/asistente/probar")}>Probar el asistente</LinkButton>
			{/snippet}
		</EmptyState>
	</div>
{:else}
	<div class="inbox" data-open={selected ? "" : undefined}>
		<nav aria-label="Conversaciones">
			<div class="filters">
				<Input type="search" aria-label="Buscar conversación" placeholder="Buscar por nombre o teléfono" bind:value={query} />
				<SegmentedControl aria-label="Mostrar" options={queues} bind:value={queue} />
			</div>

			<div class="rows">
				{#each shown as conversation (conversationKey(conversation))}
					<ConversationItem
						{conversation}
						isSelected={conversationKey(conversation) === selected}
						href={businessPath(`/conversations/${conversation.phone_number}${channelQueryOf(conversation)}`)}
					/>
				{:else}
					<p>{query.trim() ? "Ninguna conversación coincide." : "Nadie espera a una persona."}</p>
				{/each}
				{#if current.length === LIST_LIMIT}
					<p>Aquí están las {LIST_LIMIT} conversaciones más recientes.</p>
				{/if}
			</div>
		</nav>

		<div class="open">{@render children()}</div>
	</div>
{/if}

<style>
	.none {
		display: grid;
		flex: 1;
		place-items: center;
		padding: var(--space-6);
	}

	.inbox {
		display: grid;
		flex: 1;
		grid-template-columns: 18rem minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		min-height: 0;
	}

	nav {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-inline-end: 1px solid var(--border);
	}

	.filters {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.rows {
		flex: 1;
		overflow-y: auto;
	}

	p {
		padding: var(--space-6) var(--space-4);
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-align: center;
	}

	.open {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}

	/* A phone shows the list or one conversation, never both. */
	@media (max-width: 47.99rem) {
		.inbox {
			grid-template-columns: minmax(0, 1fr);

			&[data-open] nav,
			&:not([data-open]) .open {
				display: none;
			}
		}

		nav {
			border-inline-end: 0;
		}
	}
</style>
