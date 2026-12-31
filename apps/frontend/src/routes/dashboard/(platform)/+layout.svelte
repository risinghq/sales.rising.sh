<script lang="ts">
import DashboardShell from "#lib/components/shared/dashboard-shell.svelte";
import { PLATFORM_NAV } from "#lib/components/shared/platform-nav.js";
import PlatformSidebar from "#lib/components/shared/platform-sidebar.svelte";

let { children } = $props();

let shell: DashboardShell;

export const snapshot = {
  capture: () => shell.scroll.capture(),
  restore: (top: number) => shell.scroll.restore(top),
};
</script>

<DashboardShell bind:this={shell} tabs={PLATFORM_NAV}>
	{#snippet sidebar()}
		<PlatformSidebar />
	{/snippet}
	{@render children()}
</DashboardShell>
