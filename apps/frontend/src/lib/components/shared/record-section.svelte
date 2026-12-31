<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  title: string;
  /** What the heading sums up, such as how much is paid. */
  summary?: string;
  children: Snippet;
};

let { title, summary, children }: Props = $props();
</script>

<section>
	<header>
		<h2>{title}</h2>
		{#if summary}<p>{summary}</p>{/if}
	</header>
	{@render children()}
</section>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-1) var(--space-4);
		margin-block-end: var(--space-2);
	}

	h2 {
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}
</style>
