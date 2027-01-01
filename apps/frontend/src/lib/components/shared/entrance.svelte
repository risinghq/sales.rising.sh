<script lang="ts">
import type { Snippet } from "svelte";
import { WordsProvider } from "@risinghq/ui/svelte/words";
import { SPANISH } from "@risinghq/ui/words/es";
import Brand from "./brand.svelte";

let {
  title,
  lead,
  corner,
  footer,
  aside,
  children,
}: {
  title: string;
  lead?: string;
  /** Beside the logo, such as the way out. */
  corner?: Snippet;
  /** Under the sheet: the other ways in, or who to ask. */
  footer?: Snippet;
  /** Beside the sheet on a wide screen, and under it on a phone. */
  aside?: Snippet;
  children?: Snippet;
} = $props();
</script>

<!-- The frame of a page outside the panel: one sheet with one task. -->
<WordsProvider words={SPANISH}>
	<div class="ground" class:with-aside={aside}>
		<div class="task">
			<header>
				<Brand href="/" />
				{@render corner?.()}
			</header>

			<main>
				<h1>{title}</h1>
				{#if lead}<p class="lead">{lead}</p>{/if}
				{@render children?.()}
			</main>

			{#if footer}<footer>{@render footer()}</footer>{/if}
		</div>

		{#if aside}<aside>{@render aside()}</aside>{/if}
	</div>
</WordsProvider>

<style>
	.ground {
		display: grid;
		grid-template-columns: minmax(0, 25rem);
		align-content: start;
		justify-content: center;
		gap: var(--space-10);
		min-height: 100dvh;
		padding: max(var(--space-6), 14vh) var(--space-4) var(--space-8);
		background: var(--shell-ground);
	}

	.task {
		display: grid;
		align-content: start;
		gap: var(--space-4);
	}

	@media (min-width: 60rem) {
		.with-aside {
			grid-template-columns: 25rem minmax(0, 32rem);
			align-content: center;
			gap: var(--space-16);
			padding-block: var(--space-8);
		}
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: var(--control);
		padding-inline: var(--space-2);
	}

	main {
		padding: var(--space-6);
		border: 1px solid var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		overflow-wrap: anywhere;
	}

	h1 {
		font-size: var(--text-xl);
		font-weight: var(--weight-strong);
		line-height: 1.3;
		text-wrap: balance;
	}

	.lead {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	main :global(form) {
		display: grid;
		gap: var(--space-4);
		margin-block-start: var(--space-6);
	}

	footer {
		display: grid;
		gap: var(--space-2);
		padding-inline: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	footer :global(a) {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 2px;
	}
</style>
