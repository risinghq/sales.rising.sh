<script lang="ts">
import {
  type Conversation,
  type ConversationListItem,
  handoverText,
} from "@vendeya/types";
import { Avatar } from "@risinghq/ui/svelte/avatar";
import { previewOf, waitsForPerson } from "#lib/utils/conversation.js";
import { formatPhone, formatRecent } from "#lib/utils/formatters.js";

type Props = {
  conversation: Conversation & Partial<ConversationListItem>;
  isSelected?: boolean;
  href: string;
  onclick?: (event: MouseEvent) => void;
};

let { conversation, isSelected = false, href, onclick }: Props = $props();

const name = $derived(
  conversation.customer_name || formatPhone(conversation.phone_number),
);
const preview = $derived(previewOf(conversation));
const isWaiting = $derived(waitsForPerson(conversation));
</script>

<a {href} {onclick} aria-current={isSelected ? "page" : undefined}>
	<span class="face" aria-hidden="true"><Avatar {name} /></span>
	<span class="name">{name}</span>
	<time datetime={new Date(conversation.last_activity_at).toISOString()}>{formatRecent(conversation.last_activity_at)}</time>
	{#if isWaiting}
		<span class="waiting">{handoverText(conversation.handover_reason ?? "Espera a una persona")}</span>
	{:else}
		<span class="preview">{preview}</span>
	{/if}
</a>

<style>
	a {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--space-2);
		padding: var(--space-2);
		border-radius: var(--radius-md);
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

	.face {
		grid-row: span 2;
		margin-inline-end: var(--space-1);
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
		grid-column: 2 / -1;
		min-height: 1lh;
		color: var(--fg-muted);
	}

	.waiting {
		color: var(--danger);
	}
</style>
