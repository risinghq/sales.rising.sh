<script lang="ts">
import { businessPath } from "#lib/state/business.svelte.js";
import { goto, invalidateAll } from "$app/navigation";
import type { Conversation } from "@vendeya/types";
import { fetchApi } from "#lib/utils/api.js";
import {
  acceptAssignment,
  releaseConversation,
  takeOverConversation,
  type ConversationActionContext,
} from "#lib/utils/conversation-actions.js";
import { formatPhone, formatDateTime } from "#lib/utils/formatters.js";
import { toast } from "@risinghq/ui/svelte/toast";
import { auth } from "#lib/state/auth.svelte.js";
import Page from "#lib/components/shared/page.svelte";
import Button from "#lib/components/ui/button.svelte";
import { Badge } from "@risinghq/ui/svelte/elements";
import Banner from "#lib/components/ui/banner.svelte";
import Icon from "#lib/components/ui/icon.svelte";
import MessageThread from "#lib/components/conversations/message-thread.svelte";
import MessageInput from "#lib/components/conversations/message-input.svelte";
import { orderLabel, orderStatusLabel } from "#lib/utils/order-status.js";
import type { PageData } from "./$types";

interface Props {
  data: PageData;
}
let { data }: Props = $props();

const conversation = $derived(data.conversation);
const messages = $derived(data.messages);
const order = $derived(data.order);
let messageText = $state("");

/**
 * Every write below addresses the conversation by phone number, which is only
 * half its identity: the same contact can be talking to two of the business's
 * numbers. The channel account from the loaded conversation disambiguates.
 */
const channelQuery = $derived(
  conversation.channel_account_id
    ? `?channel=${encodeURIComponent(conversation.channel_account_id)}`
    : "",
);

const isHumanTakeover = $derived(conversation.status === "human_takeover");
// The agent clears `assignment_notified_at` by taking the conversation over.
const isPendingAssignment = $derived(
  conversation.assigned_agent && conversation.assignment_notified_at,
);
const isAssignedToCurrentUser = $derived(
  conversation.assigned_agent === data.user?.id,
);

/** Shared context keeps action failures in the page's toast flow. */
function actionContext(current: Conversation): ConversationActionContext {
  return {
    phoneNumber: current.phone_number,
    channelQuery,
    refresh: invalidateAll,
    notify: toast,
  };
}

async function handleTakeover() {
  await takeOverConversation(actionContext(conversation));
}

async function handleAcceptAssignment() {
  await acceptAssignment(actionContext(conversation));
}

async function handleDeclineAssignment() {
  try {
    await fetchApi(
      `/api/conversations/${conversation.phone_number}/decline-assignment${channelQuery}`,
      {
        method: "POST",
      },
    );
    toast.info("Asignación rechazada. Se asignará a otro agente.");
    goto(businessPath("/conversations"));
  } catch (error) {
    console.error("Failed to decline:", error);
    toast.error("Error al rechazar asignación");
  }
}

async function handleRelease() {
  await releaseConversation(actionContext(conversation));
}

async function handleSendMessage() {
  if (!messageText.trim()) return;

  await fetchApi(
    `/api/conversations/${conversation.phone_number}/message${channelQuery}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: messageText }),
    },
  );

  messageText = "";
  await invalidateAll();
}

const conversationsLink = {
  href: businessPath("/conversations"),
  label: "Conversaciones",
};
</script>

{#snippet sectionHeading(title: string)}
	<h2 class="mb-3 text-md font-medium text-fg">{title}</h2>
{/snippet}

<Page title={conversation.customer_name || formatPhone(conversation.phone_number)} back={conversationsLink} width="fill">
	{#snippet actions()}
		{#if isHumanTakeover}
			<Badge tone="danger">Intervención activa</Badge>
			<Button variant="secondary" size="sm" onclick={handleRelease}>Devolver al bot</Button>
		{:else}
			<Badge>Bot</Badge>
			<Button variant="secondary" size="sm" onclick={handleTakeover}>Intervenir</Button>
		{/if}
	{/snippet}

	{#if isPendingAssignment && isAssignedToCurrentUser && auth.isSalesAgent}
		<div class="shrink-0 border-b border-border-subtle p-3">
			<Banner tone="info" title="Nueva asignación de cliente">
				Te asignaron este cliente. Acepta para atenderlo o rechaza para reasignarlo.
				{#snippet action()}
					<div class="flex gap-2">
						<Button size="sm" variant="secondary" onclick={handleDeclineAssignment}>Rechazar</Button>
						<Button size="sm" onclick={handleAcceptAssignment}>Aceptar</Button>
					</div>
				{/snippet}
			</Banner>
		</div>
	{/if}

	<div class="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
		<section aria-label="Mensajes" class="flex min-h-0 min-w-0 flex-1 flex-col">
			<MessageThread {messages} />
			{#if isHumanTakeover}
				<MessageInput bind:value={messageText} onSend={handleSendMessage} />
			{/if}
		</section>

		<aside class="divide-y divide-border-subtle border-b border-border-subtle lg:w-80 lg:overflow-y-auto lg:border-b-0 lg:border-l">
			{#if order}
				<div class="p-4">
					{@render sectionHeading("Último pedido")}
					<a
						href="{businessPath()}/orders/{order.id}"
						class="flex items-center justify-between rounded-md border border-border px-3 py-2 hover:bg-hover"
					>
						<span class="font-mono text-base text-fg">{orderLabel(order.number)}</span>
						<span class="flex items-center gap-1 text-sm text-fg-muted">{orderStatusLabel(order.status)} <Icon name="arrow" class="size-3.5" /></span>
					</a>
				</div>
			{/if}

			<div class="space-y-1 p-4 text-sm text-fg-muted">
				<p class="font-mono text-fg">{formatPhone(conversation.phone_number)}</p>
				<p>Última actividad: {formatDateTime(conversation.last_activity_at)}</p>
				{#if conversation.ad_source_id}
					<p>Llegó por un anuncio: {conversation.ad_headline ?? conversation.ad_source_id}</p>
				{/if}
				{#if conversation.handover_reason}
					<p class="text-danger-text">Motivo de escalamiento: {conversation.handover_reason}</p>
				{/if}
			</div>
		</aside>
	</div>
</Page>
