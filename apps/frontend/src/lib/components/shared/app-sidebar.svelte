<script lang="ts">
import { Select } from "@risinghq/ui/svelte/select";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath, samePageIn } from "#lib/state/business.svelte.js";
import type { NavItem, NavSection } from "./navigation.js";
import SidebarFrame from "./sidebar-frame.svelte";

const sections = $derived.by((): NavSection[] => {
  const work: NavItem[] = [
    { href: businessPath(), label: "Inicio", icon: "home", exact: true },
    {
      href: businessPath("/conversations"),
      label: "Conversaciones",
      icon: "chat",
    },
    { href: businessPath("/orders"), label: "Pedidos", icon: "bag" },
    { href: businessPath("/envios"), label: "Envíos", icon: "truck" },
    { href: businessPath("/clientes"), label: "Clientes", icon: "user" },
    { href: businessPath("/catalog"), label: "Catálogo", icon: "box" },
    {
      href: businessPath("/inventario"),
      label: "Inventario",
      icon: "warehouse",
    },
  ];
  const tools: NavItem[] = [
    { href: businessPath("/asistente"), label: "Asistente", icon: "bot" },
    { href: businessPath("/campanas"), label: "Campañas", icon: "megaphone" },
  ];
  if (auth.canAccessReports) {
    tools.push(
      {
        href: businessPath("/historial"),
        label: "Historial",
        icon: "activity",
      },
      { href: businessPath("/reports"), label: "Reportes", icon: "chart" },
    );
  }
  if (auth.isAdmin) {
    tools.push({
      href: businessPath("/admin/users"),
      label: "Administración",
      icon: "sliders",
      match: businessPath("/admin"),
    });
  }
  const platform: NavItem[] = [];
  if (auth.isPlatformOperator) {
    platform.push(
      { href: "/dashboard/negocios", label: "Negocios", icon: "building" },
      { href: "/dashboard/reports", label: "Reportes", icon: "chart" },
    );
  }
  if (auth.canAccessProviders) {
    platform.push({
      href: "/dashboard/providers",
      label: "Proveedores",
      icon: "card",
    });
  }
  return [
    { title: null, items: work },
    { title: "Herramientas", items: tools },
    { title: "Plataforma", items: platform },
  ];
});

const tenantId = $derived(page.params.tenantId ?? "");
const tenantName = $derived(auth.tenants.find((t) => t.id === tenantId)?.name);
</script>

<SidebarFrame home={businessPath()} {sections} account={businessPath("/cuenta")}>
	{#snippet scope()}
		{#if auth.tenants.length > 1}
			<Select
				aria-label="Negocio"
				options={auth.tenants.map(({ id, name }) => ({ value: id, label: name }))}
				value={tenantId}
				onValueChange={(id) =>
					// A load that never reads the business id still answers for it.
					goto(samePageIn(id, page.url.pathname), { invalidateAll: true })}
			/>
		{:else if tenantName}
			<p class="truncate px-2 text-base text-fg">{tenantName}</p>
		{/if}
	{/snippet}
</SidebarFrame>
