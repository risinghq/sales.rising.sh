<script lang="ts">
import { IDLE_HOLD_HOURS } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import MessageInput from "#lib/components/conversations/message-input.svelte";
import { SAMPLE_OPENING, sampleChats } from "#lib/marketing/sample-shop.js";
import SceneChat from "../scene-chat.svelte";

const chat = sampleChats(SAMPLE_OPENING).find(
  ({ conversation }) => conversation.handover_reason,
)!;
</script>

<SceneChat {chat}>
	<MessageInput value="Hola, Diego. Por 40 polos te dejo cada uno a S/ 72." onSend={() => {}}>
		<div class="paused">
			<p>El asistente está en pausa. Vuelve solo si nadie escribe en {IDLE_HOLD_HOURS} horas.</p>
			<Button size="sm">Devolver al asistente</Button>
		</div>
	</MessageInput>
</SceneChat>

<style>
	.paused {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	p {
		flex: 1 1 12rem;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
