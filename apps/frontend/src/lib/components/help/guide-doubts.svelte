<script lang="ts">
import type { Guide } from "#lib/help/guides.js";
import PanelText from "./panel-text.svelte";

let { doubts }: { doubts: NonNullable<Guide["doubts"]> } = $props();
</script>

<section aria-labelledby="dudas">
	<h2 id="dudas">Si algo no sale</h2>
	<dl>
		{#each doubts as { title, text } (title)}
			<div>
				<dt>{title}</dt>
				<dd><PanelText {text} /></dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	h2 {
		font-family: var(--font-display);
		font-size: 2.25rem;
		font-weight: 800;
		line-height: 1;
	}

	dl {
		margin: var(--space-6) 0 0;
	}

	div {
		padding-block: var(--space-5);
		border-block-start: 1px solid var(--border);
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: var(--space-1) 0 0;
		color: var(--fg-muted);
		line-height: 1.65;
		text-wrap: pretty;
	}
</style>
