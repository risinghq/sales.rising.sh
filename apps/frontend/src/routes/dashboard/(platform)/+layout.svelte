<script lang="ts">
import DashboardShell from "#lib/components/shared/dashboard-shell.svelte";
import type { NavItem } from "#lib/components/shared/navigation.js";
import PlatformSidebar from "#lib/components/shared/platform-sidebar.svelte";

let { children } = $props();

let shell: DashboardShell;

export const snapshot = {
  capture: () => shell.scroll.capture(),
  restore: (top: number) => shell.scroll.restore(top),
};

const tabs: NavItem[] = [
  { href: "/dashboard/negocios", label: "Negocios", icon: "building" },
  { href: "/dashboard/reports", label: "Reportes", icon: "chart" },
  { href: "/dashboard/historial", label: "Historial", icon: "activity" },
  { href: "/dashboard/ajustes", label: "Ajustes", icon: "sliders" },
];
</script>

<DashboardShell bind:this={shell} {tabs}>
	{#snippet sidebar()}
		<PlatformSidebar />
	{/snippet}
	{@render children()}
</DashboardShell>
