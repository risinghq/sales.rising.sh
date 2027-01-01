<script lang="ts">
import type { Guide } from "#lib/help/guides.js";
import type { LoadedScenes } from "#lib/help/scenes.js";
import GuideScene from "./guide-scene.svelte";
import PanelText from "./panel-text.svelte";

type Props = Pick<Guide, "steps"> & { scenes: LoadedScenes };

let { steps, scenes }: Props = $props();
</script>

<ol>
	{#each steps as { title, text, picture }, i (title)}
		<li>
			<span aria-hidden="true">{i + 1}</span>
			<div>
				<h2>{title}</h2>
				<p><PanelText {text} /></p>
				{#if picture}
					{@const scene = scenes[picture.name]}
					{#if scene}<GuideScene {scene} alt={picture.alt} />{/if}
				{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		gap: var(--space-12);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: var(--space-4);
	}

	span {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-full);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
		font-weight: 500;
	}

	h2 {
		font-family: var(--font-sans);
		font-size: var(--text-xl);
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1.3;
	}

	p {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-md, 1.0625rem);
		line-height: 1.65;
		text-wrap: pretty;
	}

	@media (max-width: 40rem) {
		li {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}
	}
</style>
