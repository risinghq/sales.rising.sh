<script lang="ts">
import { IDLE_HOLD_HOURS } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Note } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { goto, invalidateAll } from "$app/navigation";
import ConversationFacts from "#lib/components/conversations/conversation-facts.svelte";
import Inbox from "#lib/components/conversations/inbox.svelte";
import MessageInput from "#lib/components/conversations/message-input.svelte";
import MessageThread from "#lib/components/conversations/message-thread.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { refreshWhileVisible } from "#lib/state/refresh.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import {
  acceptAssignment,
  type ConversationActionContext,
  declineAssignment,
  releaseConversation,
  sendMessage,
  takeOverConversation,
} from "#lib/utils/conversation-actions.js";
import { channelQueryOf, conversationKey } from "#lib/utils/conversation.js";
import { formatPhone } from "#lib/utils/formatters.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

// The page's data, replaced by each refresh until the page loads again.
let thread = $derived({
  conversation: data.conversation,
  messages: data.messages,
});
let isSending = $state(false);

// Each conversation keeps its own unsent text while the inbox is open.
const drafts = $state<Record<string, string>>({});

const conversation = $derived(thread.conversation);
const key = $derived(conversationKey(conversation));
const isHeld = $derived(conversation.status === "human_takeover");
const isOffered = $derived(
  auth.isSalesAgent &&
    Boolean(conversation.assignment_notified_at) &&
    conversation.assigned_agent === data.user?.id,
);
const context = $derived<ConversationActionContext>({
  phoneNumber: conversation.phone_number,
  channelQuery: channelQueryOf(conversation),
  refresh: invalidateAll,
  notify: toast,
});

refreshWhileVisible(async () => {
  const asked = key;
  const answer = await fetchApi<typeof thread>(
    `/api/conversations/${conversation.phone_number}${channelQueryOf(conversation)}`,
  );
  // The person may have opened another conversation meanwhile.
  if (asked === key) thread = answer;
});

async function send() {
  const [draftKey, text] = [key, drafts[key]?.trim()];
  if (!text || isSending) return;

  isSending = true;
  drafts[draftKey] = "";
  const wasSent = await sendMessage(context, text);
  if (!wasSent)
    drafts[draftKey] = [text, drafts[draftKey]].filter(Boolean).join("\n");
  isSending = false;
}

/** Copies the conversation to the simulator, to see what the assistant would say. */
async function tryIt() {
  try {
    const { simulatorPhone } = await fetchApi<{ simulatorPhone: string }>(
      "/api/simulator/load",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourcePhone: conversation.phone_number,
          sourceChannel: conversation.channel_account_id,
        }),
      },
    );
    await goto(businessPath(`/asistente/probar?chat=${simulatorPhone}`));
  } catch {
    toast.error("No se pudo copiar la conversación. Intenta de nuevo.");
  }
}

async function decline() {
  if (await declineAssignment(context))
    await goto(businessPath("/conversations"));
}
</script>

<Page
	title={conversation.customer_name || formatPhone(conversation.phone_number)}
	back={{ href: businessPath("/conversations"), label: "Conversaciones" }}
	width="fill"
>
	{#snippet actions()}
		{#if auth.canAccessSimulator}
			<Button size="sm" variant="ghost" onclick={tryIt}>Simular</Button>
		{/if}
	{/snippet}

	<Inbox conversations={data.conversations} selected={key}>
		<div class="chat">
			<ConversationFacts {conversation} order={data.order} />

			<div class="thread">
		{#key key}
			<MessageThread messages={thread.messages} />
		{/key}

		{#if isOffered}
			<div class="next">
				<Note title="Te asignaron este cliente">Acepta para atenderlo, o recházalo para que pase a otra persona.</Note>
				<Button onclick={decline}>Rechazar</Button>
				<Button variant="primary" onclick={() => acceptAssignment(context)}>Aceptar</Button>
			</div>
		{:else if isHeld}
			<MessageInput bind:value={() => drafts[key] ?? "", (text) => (drafts[key] = text)} onSend={send}>
				<div class="paused">
					<p>El asistente está en pausa. Vuelve solo si nadie escribe en {IDLE_HOLD_HOURS} horas.</p>
					<Button size="sm" onclick={() => releaseConversation(context)}>Devolver al asistente</Button>
				</div>
			</MessageInput>
		{:else}
			<div class="next">
				<p>El asistente responde esta conversación.</p>
				<Button variant="primary" onclick={() => takeOverConversation(context)}>Responder yo</Button>
			</div>
		{/if}
			</div>
		</div>
	</Inbox>
</Page>

<style>
	.chat {
		display: grid;
		flex: 1;
		grid-template-rows: auto minmax(0, 1fr);
		min-height: 0;
	}

	.thread {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}

	/* The customer sits beside the chat when both fit. */
	@media (min-width: 72rem) {
		.chat {
			grid-template-columns: minmax(0, 1fr) 18rem;
			grid-template-rows: minmax(0, 1fr);
		}

		.thread {
			grid-area: 1 / 1;
		}
	}

	.next {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);

		& > :first-child {
			flex: 1 1 12rem;
		}
	}

	.paused {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);

		& > p {
			flex: 1 1 12rem;
		}
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
