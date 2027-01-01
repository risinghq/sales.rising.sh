<script lang="ts">
import type { Snippet } from "svelte";
import ConversationItem from "#lib/components/conversations/conversation-item.svelte";
import MessageThread from "#lib/components/conversations/message-thread.svelte";
import type { SampleChat } from "#lib/marketing/sample-shop.js";
import SceneSheet from "./scene-sheet.svelte";

type Props = {
  chat: SampleChat;
  /** What the person can do next, under the messages. */
  children: Snippet;
};

let { chat, children }: Props = $props();
</script>

<SceneSheet title="Conversaciones" icon="chat" isFlush>
	<div class="customer">
		<ConversationItem conversation={chat.conversation} isSelected={false} href="/ayuda" />
	</div>
	<MessageThread messages={chat.messages} />
	{@render children()}
</SceneSheet>

<style>
	.customer {
		padding: var(--space-2);
		border-block-end: 1px solid var(--border);
	}
</style>
