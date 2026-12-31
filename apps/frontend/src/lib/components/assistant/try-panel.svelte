<script lang="ts">
import type {
  AssistantUsage,
  Conversation,
  ConversationMessage,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import { businessPath } from "#lib/state/business.svelte.js";
import { startSimulation } from "./simulation.js";
import SimulationChat from "./simulation-chat.svelte";

type Props = {
  /** The latest simulation, or null before the first one. */
  opened: {
    conversation: Conversation;
    messages: ConversationMessage[];
  } | null;
  usage: AssistantUsage;
  hasDraft: boolean;
  /** The form holds text the assistant here has not received. */
  isUnsaved: boolean;
};

let { opened, usage, hasDraft, isUnsaved }: Props = $props();

let isStarting = $state(false);

async function start() {
  isStarting = true;
  try {
    await startSimulation();
    await invalidateAll();
  } catch {
    toast.error("No se pudo crear la prueba. Intenta de nuevo.");
  } finally {
    isStarting = false;
  }
}
</script>

<section aria-label="Prueba">
	<header>
		<h2>Pruébalo</h2>
		<a href={businessPath("/asistente/probar")}>Ver todas</a>
		<Button size="sm" onclick={start} pending={isStarting}>{opened ? "Empezar otra" : "Empezar"}</Button>
	</header>

	{#if isUnsaved}
		<p class="unsaved">Guarda el borrador para que responda con tus cambios.</p>
	{/if}

	{#if opened}
		{#key opened.conversation.phone_number}
			<SimulationChat {...opened} {usage} {hasDraft} />
		{/key}
	{:else}
		<p class="none">Conversa con tu asistente como si fueras un cliente. Nadie recibe estos mensajes.</p>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-inline-start: 1px solid var(--border);
		background: var(--surface-sunken);
	}

	header {
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--space-3);
		min-height: 2.75rem;
		padding: var(--space-1) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	h2 {
		flex: 1;
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
	}

	a {
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-decoration: none;

		&:hover {
			color: var(--fg);
		}
	}

	.unsaved {
		flex: none;
		padding: var(--space-2) var(--space-4);
		border-block-end: 1px solid var(--border);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.none {
		max-width: 18rem;
		margin: auto;
		color: var(--fg-muted);
		text-align: center;
	}
</style>
