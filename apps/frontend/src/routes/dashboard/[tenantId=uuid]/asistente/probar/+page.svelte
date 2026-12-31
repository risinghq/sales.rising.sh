<script lang="ts">
import type { Conversation } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { goto, invalidateAll } from "$app/navigation";
import AssistantTabs from "#lib/components/assistant/assistant-tabs.svelte";
import SimulationChat from "#lib/components/assistant/simulation-chat.svelte";
import { simulationName } from "#lib/components/assistant/simulation.js";
import ConversationItem from "#lib/components/conversations/conversation-item.svelte";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import ListDetail from "#lib/components/shared/list-detail.svelte";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const SIMULATOR = businessPath("/asistente/probar");

/** Counts restarts, so that a restarted simulation begins with a clean composer. */
let restarts = $state(0);

const opened = $derived(data.opened);

const addressOf = ({ phone_number }: Conversation) =>
  `${SIMULATOR}?chat=${phone_number}`;

async function start() {
  try {
    const created = await fetchApi<Conversation>(
      "/api/simulator/conversations",
      { method: "POST" },
    );
    await goto(addressOf(created), { refreshAll: true });
  } catch {
    toast.error("No se pudo crear la simulación. Intenta de nuevo.");
  }
}

async function restart({ phone_number }: Conversation): Promise<boolean> {
  try {
    await fetchApi(`/api/simulator/reset/${phone_number}`, { method: "POST" });
  } catch {
    toast.error("No se pudo reiniciar. Intenta de nuevo.");
    return false;
  }

  await invalidateAll();
  restarts += 1;
  return true;
}

async function remove({ phone_number }: Conversation): Promise<boolean> {
  try {
    await fetchApi(`/api/simulator/conversations/${phone_number}`, {
      method: "DELETE",
    });
  } catch {
    toast.error("No se pudo eliminar. Intenta de nuevo.");
    return false;
  }

  await goto(SIMULATOR, { refreshAll: true });
  return true;
}
</script>

<Page
	title={opened ? simulationName(opened.conversation) : "Asistente"}
	back={opened ? { href: SIMULATOR, label: "Simulaciones" } : undefined}
	width="fill"
>
	{#snippet actions()}
		{#if opened}
			{const conversation = $derived(opened.conversation)}
			<ConfirmDialog
				action="Reiniciar"
				title="¿Reiniciar la simulación?"
				description="Se borran sus mensajes y el asistente empieza de cero."
				onconfirm={() => restart(conversation)}
			/>
			<ConfirmDialog
				action="Eliminar"
				title="¿Eliminar la simulación?"
				description="Se borra con todos sus mensajes. Las conversaciones con clientes no cambian."
				onconfirm={() => remove(conversation)}
			/>
		{/if}
	{/snippet}

	<div class="tabs" data-open={opened ? "" : undefined}><AssistantTabs /></div>

	{#if data.simulations.length === 0}
		<div class="none">
			<EmptyState
				title="Conversa con tu asistente"
				description="Escribe como si fueras un cliente y mira cómo responde. Nadie recibe estos mensajes."
			>
				{#snippet actions()}
					<Button variant="primary" onclick={start}>Nueva simulación</Button>
				{/snippet}
			</EmptyState>
		</div>
	{:else}
		<ListDetail label="Simulaciones" isOpen={Boolean(opened)}>
			{#snippet list()}
				<div class="start"><Button onclick={start}>Nueva simulación</Button></div>
				<div class="rows">
					{#each data.simulations as simulation (simulation.phone_number)}
						<ConversationItem
							conversation={{ ...simulation, customer_name: simulationName(simulation) }}
							isSelected={simulation.phone_number === opened?.conversation.phone_number}
							href={addressOf(simulation)}
						/>
					{/each}
				</div>
			{/snippet}

			{#if opened}
				{#key `${opened.conversation.phone_number} ${restarts}`}
					<SimulationChat {...opened} hasKey={data.hasKey} hasDraft={data.hasDraft} />
				{/key}
			{:else}
				<p>Elige una simulación o crea otra.</p>
			{/if}
		</ListDetail>
	{/if}
</Page>

<style>
	.tabs {
		flex: none;
		padding: var(--space-3) var(--space-4) 0;
		border-block-end: 1px solid var(--border);

		@media (max-width: 47.99rem) {
			&[data-open] {
				display: none;
			}
		}
	}

	.none {
		display: grid;
		flex: 1;
		place-items: center;
		padding: var(--space-6);
	}

	.start {
		display: grid;
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.rows {
		flex: 1;
		overflow-y: auto;
	}

	p {
		margin: auto;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
