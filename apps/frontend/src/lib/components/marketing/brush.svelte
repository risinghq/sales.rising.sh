<script lang="ts">
import type { Snippet } from "svelte";

let { children }: { children: Snippet } = $props();
</script>

<!-- One stroke of paint under a few words of a title. Use it once on a page. -->
<span class="painted"
	><svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"
		><path
			d="M3 13C24 6 52 9 84 6C122 2 158 5 197 3C199 9 195 13 198 18C160 19 131 17 98 22C64 27 33 22 5 27C1 23 6 18 3 13Z"
		/></svg
	>{@render children()}</span
>

<style>
	.painted {
		position: relative;
		display: inline-block;
		isolation: isolate;
		white-space: nowrap;
	}

	svg {
		position: absolute;
		z-index: -1;
		inset: auto -0.08em 0.02em;
		width: calc(100% + 0.16em);
		height: 0.42em;
		fill: light-dark(#ffb27a, #a8480a);
	}
</style>
