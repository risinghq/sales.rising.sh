<script lang="ts">
import { Composer } from "@risinghq/ui/svelte/chat";

type Props = {
  value: string;
  disabled?: boolean;
  onSend: () => void;
};

let { value = $bindable(""), disabled = false, onSend }: Props = $props();
</script>

<div>
	<Composer label="Mensaje" placeholder="Escribe un mensaje…" bind:value {disabled} {onSend} />
</div>

<style>
	div {
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);
	}
</style>
