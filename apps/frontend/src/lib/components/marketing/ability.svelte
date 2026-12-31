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
		padding: var(--space-6);
		background: var(--surface-raised);
	}

	.piece {
		display: grid;
		flex: 1;
		align-content: center;
		min-height: 11rem;
		margin-block-end: var(--space-6);
		font-size: var(--text-sm);
	}

	h3 {
		font-size: var(--text-lg);
		font-weight: 600;
		line-height: 1.3;
	}

	p {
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
