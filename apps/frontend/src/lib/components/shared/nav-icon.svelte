<script lang="ts" module>
import type { IconName } from "#lib/components/ui/icon.svelte";

// Each part of the panel has its own hue, so it is found by colour before it
// is read. The hue never means a state.
const hues: Partial<Record<IconName, number>> = {
  home: 60,
  chat: 180,
  bag: 45,
  truck: 250,
  user: 300,
  box: 25,
  warehouse: 90,
  bot: 285,
  megaphone: 0,
  activity: 220,
  chart: 145,
  building: 265,
};
</script>

<script lang="ts">
import Icon from "#lib/components/ui/icon.svelte";

let { name }: { name: IconName } = $props();

const hue = $derived(hues[name]);
</script>

<span style:--hue-of-icon={hue} class={{ tinted: hue !== undefined }}><Icon {name} /></span>

<style>
	span {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.125rem;

		:global(svg) {
			width: 1rem;
			height: 1rem;
		}
	}

	.tinted {
		color: light-dark(oklch(0.58 0.14 var(--hue-of-icon)), oklch(0.76 0.12 var(--hue-of-icon)));
	}
</style>
