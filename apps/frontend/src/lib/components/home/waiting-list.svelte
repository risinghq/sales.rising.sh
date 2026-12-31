<script lang="ts">
import { type Conversation, handoverText } from "@vendeya/types";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatPhone, formatRecent } from "#lib/utils/formatters.js";

type Props = { conversations: Conversation[] };

let { conversations }: Props = $props();
</script>

<ul>
	{#each conversations as conversation (conversation.channel_account_id + conversation.phone_number)}
		<li>
			<a href={businessPath(`/conversations/${conversation.phone_number}?channel=${conversation.channel_account_id}`)}>
				<span class="name">{conversation.customer_name || formatPhone(conversation.phone_number)}</span>
				<time>{formatRecent(conversation.last_activity_at)}</time>
				{#if conversation.handover_reason}
					<span class="reason">{handoverText(conversation.handover_reason)}</span>
				{/if}
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		column-gap: var(--space-3);
		padding: var(--space-3) var(--space-2);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}
	}

	.name,
	.reason {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	time,
	.reason {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
