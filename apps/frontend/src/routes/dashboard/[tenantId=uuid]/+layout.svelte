<script lang="ts">
import { invalidate } from "$app/navigation";
import { page } from "$app/state";
import AppSidebar from "#lib/components/shared/app-sidebar.svelte";
import DashboardShell from "#lib/components/shared/dashboard-shell.svelte";
import type { NavItem } from "#lib/components/shared/navigation.js";
import { businessPath } from "#lib/state/business.svelte.js";
import {
  PENDING_WORK,
  PENDING_WORK_EVERY_MS,
} from "#lib/state/pending-work.js";
import { refreshWhileVisible } from "#lib/state/refresh.svelte.js";
import type { LayoutProps } from "./$types";

let { children, data }: LayoutProps = $props();

let shell: DashboardShell;

export const snapshot = {
  capture: () => shell.scroll.capture(),
  restore: (top: number) => shell.scroll.restore(top),
};

const tabs = $derived<NavItem[]>([
  { href: businessPath(), label: "Inicio", icon: "home", exact: true },
  {
    href: businessPath("/conversations"),
    label: "Chats",
    icon: "chat",
    count: data.pending?.chats,
  },
  {
    href: businessPath("/orders"),
    label: "Pedidos",
    icon: "bag",
    count: data.pending?.orders,
  },
  { href: businessPath("/clientes"), label: "Clientes", icon: "user" },
]);

refreshWhileVisible(() => invalidate(PENDING_WORK), PENDING_WORK_EVERY_MS);
</script>

<DashboardShell bind:this={shell} {tabs}>
	{#snippet sidebar()}
		<AppSidebar pending={data.pending} />
	{/snippet}
	<!-- A page holds one business's data, so another business mounts it afresh. -->
	{#key page.params.tenantId}
		{@render children()}
	{/key}
</DashboardShell>
