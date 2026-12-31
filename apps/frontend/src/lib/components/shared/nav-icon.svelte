<script lang="ts">
import Icon, { type IconName } from "#lib/components/ui/icon.svelte";

let { name }: { name: IconName } = $props();
</script>

<!-- The icon of a part of the panel, at one size and quieter than its name. -->
<span><Icon {name} /></span>

<style>
	span {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.125rem;
		color: var(--fg-muted);

		:global(svg) {
			width: 1rem;
			height: 1rem;
		}
	}
</style>
