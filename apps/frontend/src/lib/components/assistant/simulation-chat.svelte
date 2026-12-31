<script lang="ts">
import {
  type AssistantUsage,
  type Conversation,
  type ConversationMessage,
  handoverText,
} from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { TypingIndicator } from "@risinghq/ui/svelte/chat";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { Note } from "@risinghq/ui/svelte/elements";
import { Input } from "@risinghq/ui/svelte/field";
import { invalidateAll } from "$app/navigation";
import MessageInput from "#lib/components/conversations/message-input.svelte";
import MessageThread from "#lib/components/conversations/message-thread.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import { formatDay, pluralize } from "#lib/utils/formatters.js";
import PauseNote from "./pause-note.svelte";

type Props = {
  conversation: Conversation;
  messages: ConversationMessage[];
  usage: AssistantUsage;
  /** An unpublished draft is what answers here. */
  hasDraft: boolean;
};

let { conversation, messages, usage, hasDraft }: Props = $props();

let text = $state("");
/** The customer's message the text will take the place of. */
let edited = $state.raw<ConversationMessage | null>(null);
/** Sent, and not answered yet. */
let sent = $state.raw<ConversationMessage | null>(null);
let isFromAd = $state(false);
let headline = $state("");
let hasFailed = $state(false);

const mayTry = $derived(
  usage.trials.used < usage.trials.limit && usage.pause !== "ai_paused_today",
);

const editedAt = $derived(
  edited ? messages.findIndex(({ id }) => id === edited?.id) : -1,
);
const kept = $derived(editedAt < 0 ? messages : messages.slice(0, editedAt));
const shown = $derived(sent ? [...kept, sent] : kept);
const dropped = $derived(editedAt < 0 ? 0 : messages.length - editedAt - 1);
const editNote = $derived(
  dropped > 0
    ? `Editas un mensaje. Al enviarlo se ${pluralize(dropped, "borra", "borran")} ${dropped} ${pluralize(dropped, "mensaje posterior", "mensajes posteriores")}.`
    : "Editas un mensaje.",
);
const isWithTeam = $derived(conversation.status === "human_takeover");

function startEdit(message: ConversationMessage) {
  edited = message;
  hasFailed = false;
  text = message.content;
}

function stopEdit() {
  edited = null;
  text = "";
}

/** The message as it will be stored, to show it while the assistant answers. */
const unsaved = (content: string): ConversationMessage => ({
  id: "sent",
  tenant_id: conversation.tenant_id,
  channel_account_id: conversation.channel_account_id,
  phone_number: conversation.phone_number,
  direction: "inbound",
  type: "text",
  content,
  status: "received",
  product_id: null,
  created_at: Date.now(),
});

const adClick = () => ({
  sourceId: `sim-ad-${conversation.phone_number}`,
  headline: headline.trim() || "Anuncio de prueba",
});

async function send() {
  const message = text.trim();
  if (!message || sent) return;

  sent = unsaved(message);
  text = "";
  hasFailed = false;
  try {
    await fetchApi("/api/simulator/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phoneNumber: conversation.phone_number,
        message,
        replaces: edited?.id,
        referral: isFromAd ? adClick() : undefined,
      }),
    });
    isFromAd = false;
  } catch {
    // Whatever was typed meanwhile stays after the text that comes back.
    text = [message, text].filter(Boolean).join("\n");
    hasFailed = true;
  }

  await invalidateAll();
  edited = null;
  sent = null;
}
</script>

<MessageThread
	messages={shown}
	currentUserSide="inbound"
	empty="Escribe como si fueras un cliente. Nadie recibe estos mensajes."
	onedit={mayTry && !sent ? startEdit : undefined}
>
	{#if sent}<TypingIndicator label="El asistente está escribiendo" />{/if}
</MessageThread>

{#if !mayTry}
	<div class="notice">
		{#if usage.pause === "ai_paused_today"}
			<PauseNote pause={usage.pause} renewsOn={usage.renews_on} />
		{:else}
			<Note tone="warning" title="Se acabaron las pruebas de este mes">
				Son {usage.trials.limit} al mes y vuelven el {formatDay(usage.renews_on)}. Las respuestas a tus clientes no cambian.
			</Note>
		{/if}
	</div>
{:else if isWithTeam && !edited && !sent}
	<div class="notice">
		<Note title="El asistente la pasó al equipo">
			{conversation.handover_reason ? `${handoverText(conversation.handover_reason)}. ` : ""}Para seguir probando, edita un mensaje o reinicia la simulación.
		</Note>
	</div>
{:else}
	{#if hasFailed}
		<div class="notice" role="alert">
			<Note tone="danger" title="El asistente no pudo responder">
				Tu mensaje sigue abajo para que lo envíes de nuevo.
			</Note>
			<LinkButton href={businessPath("/asistente/registro?fallaron=1")}>Ver el motivo</LinkButton>
		</div>
	{/if}
	<MessageInput bind:value={text} onSend={send}>
		{#if edited && !sent}
			<div class="row">
				<p>
					{editNote}
				</p>
				<Button size="sm" variant="ghost" onclick={stopEdit}>Cancelar</Button>
			</div>
		{:else}
			<div class="row">
				<Checkbox bind:checked={isFromAd}>Llega por un anuncio</Checkbox>
				{#if isFromAd}
					<Input aria-label="Titular del anuncio" placeholder="Titular del anuncio" bind:value={headline} />
				{/if}
				{#if hasDraft}
					<p>Responde tu <a href={businessPath("/asistente")}>borrador</a></p>
				{/if}
			</div>
		{/if}
	</MessageInput>
{/if}

<style>
	.notice {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);

		& > :global(:first-child) {
			flex: 1 1 14rem;
		}
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		min-height: var(--control);
		font-size: var(--text-sm);
	}

	p {
		flex: 1;
		color: var(--fg-muted);
	}

	a {
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 0.2em;
	}

	a:hover {
		text-decoration-color: currentColor;
	}
</style>
