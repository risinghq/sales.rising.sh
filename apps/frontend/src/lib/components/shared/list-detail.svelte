<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  /** Names the list for a screen reader. */
  label: string;
  /** Something from the list is on show, so a phone shows that. */
  isOpen: boolean;
  list: Snippet;
  children: Snippet;
};

let { label, isOpen, list, children }: Props = $props();
</script>

<div class="panes" data-open={isOpen ? "" : undefined}>
	<nav aria-label={label}>{@render list()}</nav>
	<div class="open">{@render children()}</div>
</div>

<style>
	.panes {
		display: grid;
		flex: 1;
		grid-template-columns: 20rem minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		min-height: 0;
	}

	nav {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-inline-end: 1px solid var(--border);
	}

	.open {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}

	/* A phone shows the list or what it opened, never both. */
	@media (max-width: 47.99rem) {
		.panes {
			grid-template-columns: minmax(0, 1fr);

			&[data-open] nav,
			&:not([data-open]) .open {
				display: none;
			}
		}

		nav {
			border-inline-end: 0;
		}
	}
</style>
