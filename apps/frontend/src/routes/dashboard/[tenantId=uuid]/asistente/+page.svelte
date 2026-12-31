<script lang="ts">
import AssistantTabs from "#lib/components/assistant/assistant-tabs.svelte";
import SettingsForm from "#lib/components/assistant/settings-form.svelte";
import TryPanel from "#lib/components/assistant/try-panel.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

let isUnsaved = $state(false);
</script>

<Page icon="bot" title="Asistente" width="fill">
	<div class={["panes", { alone: !data.trial }]}>
		<div class="editor">
			<div class="tabs"><AssistantTabs /></div>
			<SettingsForm
				versions={data.versions}
				locations={data.locations}
				canEdit={auth.canEditCatalog}
				bind:isUnsaved
			/>
		</div>

		{#if data.trial}
			<div class="trial">
				<TryPanel {...data.trial} hasDraft={data.versions.draft !== null} {isUnsaved} />
			</div>
		{/if}
	</div>
</Page>

<style>
	.panes {
		display: grid;
		flex: 1;
		grid-template-rows: minmax(0, 1fr);
		grid-template-columns: minmax(0, 1fr);
		min-height: 0;
	}

	.editor {
		--tabs-gap: 0;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.tabs {
		display: flex;
		flex: none;
		align-items: center;
		min-height: 2.75rem;
		padding: var(--space-1) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.trial {
		display: none;
	}

	/* A narrower window tries the assistant on its own page, one tab away. */
	@media (min-width: 72rem) {
		.panes:not(.alone) {
			grid-template-columns: minmax(0, 1fr) 24rem;
		}

		.trial {
			display: grid;
			min-height: 0;
		}
	}
</style>
