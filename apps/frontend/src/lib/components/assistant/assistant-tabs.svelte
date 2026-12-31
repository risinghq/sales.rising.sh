<script lang="ts">
import { page } from "$app/state";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";

const parts = [
  { label: "Configuración", href: businessPath("/asistente") },
  { label: "Probar", href: businessPath("/asistente/probar") },
  { label: "Registro", href: businessPath("/asistente/registro") },
];
const tabs = $derived(
  parts.map((part) => ({
    ...part,
    isCurrent: page.url.pathname === part.href,
  })),
);
</script>

<!-- The other two are for who tunes the assistant, and one tab is no choice. -->
{#if auth.canAccessSimulator}
	<QueueTabs label="Asistente" {tabs} />
{/if}
