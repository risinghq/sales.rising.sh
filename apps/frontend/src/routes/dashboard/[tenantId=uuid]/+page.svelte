<script lang="ts">
import { goto } from "$app/navigation";
import { page } from "$app/state";
import ToDo from "#lib/components/home/to-do.svelte";
import WaitingList from "#lib/components/home/waiting-list.svelte";
import Page from "#lib/components/shared/page.svelte";
import SetupChecklist from "#lib/components/shared/setup-checklist.svelte";
import Banner from "#lib/components/ui/banner.svelte";
import Button from "#lib/components/ui/button.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

/** How many waiting conversations the page names; the rest are one link away. */
const NAMED = 6;

let { data }: { data: PageData } = $props();

// The business OpenAI key is what lets the bot think. The tenant list says
// whether it is stored, so the page can warn before a customer finds out.
const activeTenant = $derived(
  auth.tenants.find((tenant) => tenant.id === page.params.tenantId),
);

// A new business's admin answers what it sells before anything else, since
// the catalog forms follow the answer. An operator visiting has no role in
// the business and is never sent there.
$effect(() => {
  if (activeTenant?.role === "admin" && activeTenant.business_kind === null) {
    void goto(businessPath("/bienvenida"), { replace: true });
  }
});
</script>

<Page title="Inicio" width="narrow">
	<div class="home">
		{#if auth.isAdmin}
			<SetupChecklist />
		{:else if activeTenant?.ai_configured === false}
			<!-- An admin sees the missing key as the checklist's first step. -->
			<Banner tone="warning" title="Falta la clave de OpenAI">
				Sin ella el asistente no puede interpretar los mensajes de los clientes.
				{#snippet action()}
					{#if auth.isPlatformOperator}
						<Button href={businessPath("/admin/settings")} variant="secondary" size="sm">Configurar</Button>
					{/if}
				{/snippet}
			</Banner>
		{/if}

		<section>
			<h2>Por hacer</h2>
			<ToDo waiting={data.waiting.length} metrics={data.metrics} />
		</section>

		{#if data.waiting.length > 0}
			<section>
				<h2>Esperan tu respuesta</h2>
				<WaitingList conversations={data.waiting.slice(0, NAMED)} />
			</section>
		{/if}
	</div>
</Page>

<style>
	.home {
		display: grid;
		gap: var(--space-8);
	}

	h2 {
		margin-block-end: var(--space-2);
		padding-inline: var(--space-2);
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}
</style>
