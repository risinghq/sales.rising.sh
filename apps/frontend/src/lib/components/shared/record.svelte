<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  /** Where the record stands, over both columns. */
  lead?: Snippet;
  /** What people work on: the lines, the payments, the history. */
  children: Snippet;
  /** What describes the record. It follows the work on a narrow screen. */
  about: Snippet;
};

let { lead, children, about }: Props = $props();
</script>

<div class="record">
	{#if lead}<div class="lead">{@render lead()}</div>{/if}
	<div class="work">{@render children()}</div>
	<div class="about">{@render about()}</div>
</div>

<style>
	.record {
		display: grid;
		gap: var(--space-8);
		max-width: 64rem;
	}

	.work,
	.about {
		display: grid;
		align-content: start;
		gap: var(--space-8);
		min-width: 0;
	}

	@media (min-width: 64rem) {
		.record {
			grid-template-columns: minmax(0, 1fr) 20rem;
			column-gap: var(--space-12);
		}

		.lead {
			grid-column: 1 / -1;
		}
	}
</style>
