<script lang="ts">
import { Note } from "@risinghq/ui/svelte/elements";
import { goto } from "$app/navigation";
import SetupChecklist from "#lib/components/home/setup-checklist.svelte";
import ToDo from "#lib/components/home/to-do.svelte";
import WaitingList from "#lib/components/home/waiting-list.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageProps } from "./$types";

/** How many waiting conversations the page names; the rest are one link away. */
const NAMED = 6;

let { data }: PageProps = $props();

// A new business's admin answers what it sells before anything else, since
// the catalog forms follow the answer. An operator visiting has no role in
// the business and is never sent there.
$effect(() => {
  const business = auth.openTenant;
  if (business?.role === "admin" && business.business_kind === null) {
    void goto(businessPath("/bienvenida"), { replace: true });
  }
});
</script>

<Page title="Inicio" width="narrow">
	<div class="home">
		{#if data.setup && !data.setup.complete}
			<SetupChecklist status={data.setup} />
		{:else if !data.setup && auth.openTenant?.ai_configured === false}
			<!-- An admin sees the missing key as the checklist's first step. -->
			<Note tone="warning" title="El asistente no está respondiendo">
				Falta la clave de OpenAI. Pide a quien administra el negocio que la agregue en Configuración.
			</Note>
		{/if}

		<RecordSection title="Por hacer">
			<ToDo waiting={data.pending?.chats ?? data.waiting.length} metrics={data.metrics} missing={data.missing} />
		</RecordSection>

		{#if data.waiting.length > 0}
			<RecordSection title="Esperan tu respuesta">
				<WaitingList conversations={data.waiting.slice(0, NAMED)} />
			</RecordSection>
		{/if}
	</div>
</Page>

<style>
	.home {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
	}
</style>
