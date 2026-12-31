<script lang="ts">
import { type Conversation, handoverText } from "@vendeya/types";
import { Avatar } from "@risinghq/ui/svelte/avatar";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatPhone, formatRecent } from "#lib/utils/formatters.js";

type Props = { conversations: Conversation[] };

let { conversations }: Props = $props();

const nameOf = ({ customer_name, phone_number }: Conversation) =>
  customer_name || formatPhone(phone_number);
</script>

<ul>
	{#each conversations as conversation (conversation.channel_account_id + conversation.phone_number)}
		<li>
			<a href={businessPath(`/conversations/${conversation.phone_number}?channel=${conversation.channel_account_id}`)}>
				<Avatar name={nameOf(conversation)} />
				<span class="name">{nameOf(conversation)}</span>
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
		padding: var(--space-1);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		list-style: none;
	}

	a {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--space-3);
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-md);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}

		& > :global(:first-child) {
			grid-row: span 2;
		}
	}

	.name,
	.reason {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.name {
		font-weight: var(--weight-medium);
	}

	.reason {
		grid-column: 2 / -1;
	}

	time,
	.reason {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
