<script lang="ts">
import type { ConversationMessage } from "@vendeya/types";
import { Chat } from "@risinghq/ui/svelte/chat";
import { messageDays } from "#lib/utils/conversation.js";
import MessageBubble from "./message-bubble.svelte";

type Props = {
  messages: ConversationMessage[];
  currentUserSide?: "inbound" | "outbound";
};

let { messages, currentUserSide = "outbound" }: Props = $props();

const days = $derived(messageDays(messages));
</script>

<div class="scroller">
	<Chat label="Mensajes">
		{#each days as { day, label, messages } (day)}
			<h2>{label}</h2>
			{#each messages as message (message.id)}
				<MessageBubble
					direction={message.direction}
					type={message.type}
					content={message.content}
					status={message.status}
					createdAt={message.created_at}
					{currentUserSide}
				/>
			{/each}
		{:else}
			<p>Todavía no hay mensajes.</p>
		{/each}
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

	h2,
	p {
		align-self: center;
		padding-block: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-xs);
		font-weight: var(--weight-regular);
	}
</style>
