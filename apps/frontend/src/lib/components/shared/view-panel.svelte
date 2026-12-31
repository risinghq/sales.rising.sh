<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  /** The tabs between this and the page's tables, in the same bar. */
  views: Snippet;
  /** `narrow` caps a form to one readable column. */
  width?: "wide" | "narrow";
  children: Snippet;
};

let { views, width = "wide", children }: Props = $props();
</script>

<!-- What a `list` page shows in place of a table, such as a form. -->
<div class="views">{@render views()}</div>
<div class={["body", width]}>{@render children()}</div>

<style>
	.views {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding: var(--space-1) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.body {
		padding: var(--space-6) var(--space-4);
	}

	.narrow {
		max-width: 44rem;
	}
</style>
