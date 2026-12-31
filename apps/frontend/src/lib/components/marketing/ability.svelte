<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  title: string;
  text: string;
  wide?: boolean;
  /** The piece of the product that shows it. */
  children: Snippet;
};

let { title, text, wide = false, children }: Props = $props();
</script>

<li class={{ wide }}>
	<div class="piece" aria-hidden="true">{@render children()}</div>
	<h3>{title}</h3>
	<p>{text}</p>
</li>

<style>
	li {
		display: flex;
		flex-direction: column;
		background: var(--surface-raised);
		padding: var(--space-2) var(--space-2) var(--space-6);
	}

	.piece {
		display: grid;
		flex: 1;
		align-content: center;
		min-height: 14rem;
		margin-block-end: var(--space-5);
		padding: var(--space-5);
		border-radius: var(--radius-md);
		background: var(--shell-ground);
		font-size: var(--text-sm);
	}

	h3 {
		padding-inline: var(--space-4);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: 1.3;
	}

	p {
		padding-inline: var(--space-4);
		max-width: 46ch;
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	@media (min-width: 64rem) {
		.wide {
			grid-column: span 2;
		}
	}
</style>
