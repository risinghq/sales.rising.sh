<script lang="ts">
import type { Conversation, ConversationListItem } from "@vendeya/types";
import { previewOf, waitsForPerson } from "#lib/utils/conversation.js";
import { formatPhone, formatRecent } from "#lib/utils/formatters.js";

type Props = {
  conversation: Conversation & Partial<ConversationListItem>;
  isSelected?: boolean;
  /** A row is a link in the inbox and a button in the simulator. */
  href?: string;
  onclick?: () => void;
};

let { conversation, isSelected = false, href, onclick }: Props = $props();

const isWaiting = $derived(waitsForPerson(conversation));
</script>

{#snippet body()}
	<span class="name">{conversation.customer_name || formatPhone(conversation.phone_number)}</span>
	<time datetime={new Date(conversation.last_activity_at).toISOString()}>{formatRecent(conversation.last_activity_at)}</time>
	<span class="preview">{previewOf(conversation)}</span>
	{#if isWaiting}
		<span class="waiting">{conversation.handover_reason ?? "Espera a una persona"}</span>
	{/if}
{/snippet}

{#if href}
	<a {href} aria-current={isSelected ? "page" : undefined}>{@render body()}</a>
{:else}
	<button type="button" {onclick} aria-pressed={isSelected}>{@render body()}</button>
{/if}

<style>
	a,
	button {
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

		&:is([aria-current="page"], [aria-pressed="true"]) {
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
