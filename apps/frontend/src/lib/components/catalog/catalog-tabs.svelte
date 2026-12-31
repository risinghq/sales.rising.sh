<script lang="ts">
import { page } from "$app/state";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";

const tabs = $derived(
  [
    { label: "Productos", href: businessPath("/catalog") },
    { label: "Promociones", href: businessPath("/catalog/promociones") },
    ...(auth.canEditCatalog
      ? [{ label: "Lo que piden", href: businessPath("/catalog/faltantes") }]
      : []),
  ].map((tab) => ({ ...tab, isCurrent: tab.href === page.url.pathname })),
);
</script>

<QueueTabs label="Catálogo" {tabs} />
