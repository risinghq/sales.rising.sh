<script lang="ts">
import type { Guide } from "#lib/help/guides.js";
import sizes from "#lib/help/pictures.json";

let { name, alt }: NonNullable<Guide["steps"][number]["picture"]> = $props();

const size = $derived(sizes[name]);
</script>

<!-- A screen of the panel fills the frame; a dialog keeps its own size. -->
<figure>
	<!-- On a phone the picture is small, so it opens at its full size. -->
	<a href="/ayuda/{name}.webp" target="_blank" rel="noopener">
		<img src="/ayuda/{name}.webp" {alt} width={size.width} height={size.height} loading="lazy" decoding="async" />
	</a>
</figure>

<style>
	figure {
		display: grid;
		place-items: center;
		margin: var(--space-5) 0 0;
		padding: clamp(var(--space-3), 3vw, var(--space-6));
		border-radius: var(--radius-lg);
		background: light-dark(#f1e9dc, #2a211a);
	}

	a {
		max-width: 100%;
		border-radius: 0.625rem;
	}

	img {
		display: block;
		max-width: 100%;
		height: auto;
		border-radius: 0.625rem;
		box-shadow: 0 0 0 1px rgb(35 28 23 / 8%), 0 8px 24px rgb(35 28 23 / 10%);
	}
</style>
