<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  title: string;
  /** What it does or where it stands. */
  about: string;
  /** The button or switch that changes it. */
  children?: Snippet;
};

let { title, about, children }: Props = $props();
</script>

<li>
	<div>
		{title}
		<small>{about}</small>
	</div>
	{@render children?.()}
</li>

<style>
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding-block: var(--space-2);
	}

	:global(li) + li {
		border-block-start: 1px solid var(--border);
	}

	div {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
