<script lang="ts">
import type { ConversationMessage } from "@vendeya/types";
import type { Snippet } from "svelte";
import { Chat } from "@risinghq/ui/svelte/chat";
import Icon from "#lib/components/ui/icon.svelte";
import { attachmentPath, messageDays } from "#lib/utils/conversation.js";
import MessageBubble from "./message-bubble.svelte";

type Props = {
  messages: ConversationMessage[];
  currentUserSide?: "inbound" | "outbound";
  /** Said while there are no messages. */
  empty?: string;
  /** Offers to change a text the customer wrote. */
  onedit?: (message: ConversationMessage) => void;
  /** What follows the newest message. */
  children?: Snippet;
};

let {
  messages,
  currentUserSide = "outbound",
  empty = "Todavía no hay mensajes.",
  onedit,
  children,
}: Props = $props();

const days = $derived(messageDays(messages));
</script>

<div class="scroller">
	<Chat label="Mensajes">
		{#each days as { day, label, messages } (day)}
			<h2>{label}</h2>
			{#each messages as message (message.id)}
				{#snippet edit()}
					<button type="button" aria-label="Editar mensaje" onclick={() => onedit?.(message)}>
						<Icon name="pencil" />
					</button>
				{/snippet}
				<MessageBubble
					direction={message.direction}
					type={message.type}
					content={message.content}
					status={message.status}
					createdAt={message.created_at}
					attachment={message.attachment}
					fileSrc={message.attachment && attachmentPath(message, message.attachment.id)}
					{currentUserSide}
					actions={onedit && message.direction === "inbound" && message.type === "text" ? edit : undefined}
				/>
			{/each}
		{:else}
			<p>{empty}</p>
		{/each}
		{@render children?.()}
	</Chat>
</div>

<style>
	/* Reversed, so it opens at the newest message and stays there as more arrive. */
	.scroller {
		display: flex;
		flex: 1;
		flex-direction: column-reverse;
		min-height: 0;
		overflow-y: auto;

		& > :global([data-slot="chat"]) {
			--chat-gap: var(--space-2);
			margin-block-end: auto;
			padding: var(--space-4);
		}
	}

	button {
		display: grid;
		place-items: center;
		width: var(--control-sm);
		height: var(--control-sm);
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		background: var(--surface-raised);
		color: var(--fg-muted);

		&:hover {
			color: var(--fg);
		}

		/* The finger's target is wider than the drawn button. */
		&::after {
			position: absolute;
			inset: calc(-1 * var(--space-2));
			content: "";
		}
	}

	h2,
	p {
		align-self: center;
		padding-block: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-xs);
		font-weight: var(--weight-regular);
	}
</style>
