<script lang="ts">
import { auth } from "#lib/state/auth.svelte.js";
import type { NavItem, NavSection } from "./navigation.js";
import { PLATFORM_NAV } from "./platform-nav.js";
import SidebarFrame from "./sidebar-frame.svelte";

const sections = $derived.by((): NavSection[] => {
  const businesses: NavItem[] = auth.tenants.map(({ id, name }) => ({
    href: `/dashboard/${id}`,
    label: name,
    icon: "building",
  }));

  return [
    { title: null, items: PLATFORM_NAV },
    { title: "Entrar a un negocio", items: businesses },
  ];
});
</script>

<SidebarFrame home="/dashboard/negocios" {sections}>
	{#snippet scope()}
		<p class="px-2 text-base text-fg">Plataforma</p>
	{/snippet}
</SidebarFrame>
