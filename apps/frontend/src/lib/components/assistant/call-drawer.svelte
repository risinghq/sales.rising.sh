<script lang="ts">
import type { AssistantCall } from "@vendeya/types";
import { Drawer } from "@risinghq/ui/svelte/drawer";
import { Note } from "@risinghq/ui/svelte/elements";
import Facts from "#lib/components/shared/facts.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDateTime, formatPhone } from "#lib/utils/formatters.js";
import { callContact, callSeconds, callTokens } from "./call.js";

let { call = $bindable() }: { call: AssistantCall | null } = $props();

// The last one stays on show while the drawer slides away.
let shown = $state.raw<AssistantCall | null>(null);
$effect.pre(() => {
  if (call) shown = call;
});

const facts = $derived(
  shown
    ? [
        { label: "Teléfono", value: formatPhone(shown.phone_number) },
        { label: "Modelo", value: shown.model },
        { label: "Demora", value: callSeconds(shown) },
        { label: "Tokens", value: callTokens(shown) },
      ]
    : [],
);

/** A simulation is in the simulator, and a real conversation in the inbox. */
const conversationOf = (from: AssistantCall) =>
  from.is_simulation
    ? businessPath(`/asistente/probar?chat=${from.phone_number}`)
    : businessPath(
        `/conversations/${from.phone_number}?${new URLSearchParams({ channel: from.channel_account_id })}`,
      );
</script>

<Drawer
	side="right"
	bind:open={() => call !== null, (isOpen) => { if (!isOpen) call = null; }}
	title={shown ? callContact(shown) : ""}
	description={shown ? formatDateTime(shown.created_at) : ""}
	style="width: 32rem"
>
	{#if shown}
		<div class="call">
			{#if shown.error_message}
				<Note tone="danger" title="El modelo falló">{shown.error_message}</Note>
			{/if}

			<Facts {facts} />
			<a href={conversationOf(shown)}>{shown.is_simulation ? "Abrir la simulación" : "Abrir la conversación"}</a>

			<section>
				<h3>Lo que contestó</h3>
				<pre>{shown.response || "Sin respuesta"}</pre>
			</section>
			<section>
				<h3>Lo que leyó</h3>
				<pre>{shown.prompt}</pre>
			</section>
		</div>
	{/if}
</Drawer>

<style>
	.call {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		font-size: var(--text-sm);
	}

	a {
		justify-self: start;
	}

	h3 {
		margin-block-end: var(--space-2);
		font-size: var(--text-sm);
		font-weight: var(--weight-medium);
	}

	pre {
		padding: var(--space-3);
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
		font-size: var(--text-xs);
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}
</style>
