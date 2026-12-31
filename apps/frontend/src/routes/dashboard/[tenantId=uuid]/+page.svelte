<script lang="ts">
import { REPLIES_WARNING_SHARE } from "@vendeya/types";
import { Note } from "@risinghq/ui/svelte/elements";
import { goto } from "$app/navigation";
import PauseNote from "#lib/components/assistant/pause-note.svelte";
import MoneySummary from "#lib/components/home/money-summary.svelte";
import SetupChecklist from "#lib/components/home/setup-checklist.svelte";
import ToDo from "#lib/components/home/to-do.svelte";
import WaitingList from "#lib/components/home/waiting-list.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatDay } from "#lib/utils/formatters.js";
import { SUPPORT } from "#lib/utils/support.js";
import type { PageProps } from "./$types";

/** How many waiting conversations the page names; the rest are one link away. */
const NAMED = 6;

let { data }: PageProps = $props();

/** How many replies are left once the month is nearly used up, or null. */
const repliesLeft = $derived.by(() => {
  const { used, limit } = data.usage.replies;
  return used >= limit * REPLIES_WARNING_SHARE ? limit - used : null;
});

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

<Page icon="home" title="Inicio">
	<div class={["home", { split: data.waiting.length > 0 }]}>
		<div class="column">
			{#if data.usage.pause}
				<PauseNote pause={data.usage.pause} renewsOn={data.usage.renews_on} />
			{:else if repliesLeft !== null}
				<Note tone="warning" title="Quedan {repliesLeft} respuestas del asistente este mes">
					Al acabarse, cada chat pasa a tu equipo hasta el {formatDay(data.usage.renews_on)}. Escríbenos al {SUPPORT.phoneDisplay} para cambiar de plan.
				</Note>
			{/if}

			{#if data.setup && !data.setup.complete}
				<SetupChecklist status={data.setup} />
			{/if}

			<RecordSection title="Por hacer">
				<ToDo waiting={data.pending?.chats ?? data.waiting.length} metrics={data.metrics} missing={data.missing} />
			</RecordSection>

			<RecordSection title="Tu dinero">
				<MoneySummary metrics={data.metrics} />
			</RecordSection>
		</div>

		{#if data.waiting.length > 0}
			<RecordSection title="Esperan tu respuesta">
				<WaitingList conversations={data.waiting.slice(0, NAMED)} />
			</RecordSection>
		{/if}
	</div>
</Page>

<style>
	.home,
	.column {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
		align-content: start;
	}

	.home {
		max-width: 48rem;
	}

	.split {
		max-width: 72rem;

		@media (min-width: 72rem) {
			grid-template-columns: minmax(0, 1fr) 22rem;
		}
	}
</style>
