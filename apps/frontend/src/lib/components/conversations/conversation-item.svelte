<script lang="ts">
import {
  type Conversation,
  type ConversationListItem,
  handoverText,
} from "@vendeya/types";
import { previewOf, waitsForPerson } from "#lib/utils/conversation.js";
import { formatPhone, formatRecent } from "#lib/utils/formatters.js";

type Props = {
  conversation: Conversation & Partial<ConversationListItem>;
  isSelected?: boolean;
  href: string;
};

let { conversation, isSelected = false, href }: Props = $props();

const preview = $derived(previewOf(conversation));
const isWaiting = $derived(waitsForPerson(conversation));
</script>

<a {href} aria-current={isSelected ? "page" : undefined}>
	<span class="name">{conversation.customer_name || formatPhone(conversation.phone_number)}</span>
	<time datetime={new Date(conversation.last_activity_at).toISOString()}>{formatRecent(conversation.last_activity_at)}</time>
	{#if preview}<span class="preview">{preview}</span>{/if}
	{#if isWaiting}
		<span class="waiting">{handoverText(conversation.handover_reason ?? "Espera a una persona")}</span>
	{/if}
</a>

<style>
	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--space-1) var(--space-3);
		width: 100%;
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
		color: var(--fg);
		font-size: var(--text-sm);
		text-align: start;
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}

		&[aria-current="page"] {
			background: var(--surface-active);
		}

		&:focus-visible {
			outline-offset: -2px;
		}
	}

	.name,
	.preview,
	.waiting {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.name {
		font-weight: var(--weight-medium);
	}

	time {
		color: var(--fg-muted);
		font-size: var(--text-xs);
		line-height: inherit;
	}

	.preview,
	.waiting {
		grid-column: 1 / -1;
		min-height: 1lh;
		color: var(--fg-muted);
	}

	.waiting {
		color: var(--danger);
	}
</style>
