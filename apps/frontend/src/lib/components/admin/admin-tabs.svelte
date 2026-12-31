<script lang="ts">
import { page } from "$app/state";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import { businessPath } from "#lib/state/business.svelte.js";

const parts = [
  { label: "Equipo", href: businessPath("/admin/users") },
  { label: "Números", href: businessPath("/admin/channels") },
  { label: "Entregas y pagos", href: businessPath("/admin/orders") },
  { label: "Configuración", href: businessPath("/admin/settings") },
];
const tabs = $derived(
  parts.map((part) => ({
    ...part,
    isCurrent: page.url.pathname === part.href,
  })),
);
</script>

<QueueTabs label="Administración" {tabs} />
