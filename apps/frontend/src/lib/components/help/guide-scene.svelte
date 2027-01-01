<script lang="ts">
import type { Component } from "svelte";

type Props = {
  scene: Component;
  /** What the scene shows, for someone who cannot see it. */
  alt: string;
};

let { scene: Scene, alt }: Props = $props();
</script>

<!-- The scene is the panel's own parts with sample data. It is there to be
     looked at, so nothing in it takes a click, the focus or a screen reader. -->
<div class="frame" role="img" aria-label={alt}>
	<div class="scene" inert><Scene /></div>
</div>

<style>
	.frame {
		margin: var(--space-5) 0 0;
		padding: clamp(var(--space-3), 3vw, var(--space-6));
		border-radius: var(--radius-lg);
		background: var(--shell-ground);
	}

	.scene {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
	}
</style>
