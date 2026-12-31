<script lang="ts">
import type { Snippet } from "svelte";
import { Composer } from "@risinghq/ui/svelte/chat";

type Props = {
  value: string;
  disabled?: boolean;
  onSend: () => void;
  /** What goes with the message, above the text. */
  children?: Snippet;
};

let {
  value = $bindable(""),
  disabled = false,
  onSend,
  children,
}: Props = $props();
</script>

<div>
	{@render children?.()}
	<Composer label="Mensaje" placeholder="Escribe un mensaje…" bind:value {disabled} {onSend} />
</div>

<style>
	div {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);
	}
</style>
