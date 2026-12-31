<script lang="ts">
import { page } from "$app/state";
import AppSidebar from "#lib/components/shared/app-sidebar.svelte";
import DashboardShell from "#lib/components/shared/dashboard-shell.svelte";
import type { NavItem } from "#lib/components/shared/navigation.js";
import { businessPath } from "#lib/state/business.svelte.js";

let { children } = $props();

let shell: DashboardShell;

export const snapshot = {
  capture: () => shell.scroll.capture(),
  restore: (top: number) => shell.scroll.restore(top),
};

const tabs = $derived<NavItem[]>([
  { href: businessPath(), label: "Inicio", icon: "home", exact: true },
  { href: businessPath("/conversations"), label: "Chats", icon: "chat" },
  { href: businessPath("/orders"), label: "Pedidos", icon: "bag" },
  { href: businessPath("/clientes"), label: "Clientes", icon: "user" },
]);
</script>

<DashboardShell bind:this={shell} {tabs}>
	{#snippet sidebar()}
		<AppSidebar />
	{/snippet}
	<!-- A page holds one business's data, so another business mounts it afresh. -->
	{#key page.params.tenantId}
		{@render children()}
	{/key}
</DashboardShell>
