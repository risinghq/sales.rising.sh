<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { SAMPLE_OPENING, sampleChats } from "#lib/marketing/sample-shop.js";
import SceneChat from "../scene-chat.svelte";

const chat = sampleChats(SAMPLE_OPENING).find(
  ({ conversation }) => conversation.customer_name === "Rosa Quispe",
)!;
</script>

<SceneChat {chat}>
	<div class="next">
		<span>El asistente responde esta conversación.</span>
		<Button variant="primary">Responder yo</Button>
	</div>
</SceneChat>

<style>
	.next {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
