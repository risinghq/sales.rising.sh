<script lang="ts">
import { CopyButton } from "@risinghq/ui/svelte/copy-button";

let { text }: { text: string } = $props();
</script>

<!-- @component One text to take elsewhere, such as a link or a token. -->
<div>
	<code>{text}</code>
	<CopyButton {text} />
</div>

<style>
	div {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-2) var(--space-2) var(--space-3);
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
	}

	code {
		flex: 1;
		min-width: 0;
		font-size: var(--text-sm);
		overflow-wrap: anywhere;
		user-select: all;
	}
</style>
