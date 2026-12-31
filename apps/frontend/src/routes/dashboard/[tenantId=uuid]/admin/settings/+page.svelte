<script lang="ts">
import AdminTabs from "#lib/components/admin/admin-tabs.svelte";
import BusinessDetails from "#lib/components/admin/business-details.svelte";
import CaliddaCredit from "#lib/components/admin/calidda-credit.svelte";
import OpenaiKey from "#lib/components/admin/openai-key.svelte";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<Page icon="sliders" title="Administración" width="narrow">
	<AdminTabs />

	<div class="parts">
		{#if auth.openTenant}
			<BusinessDetails business={auth.openTenant} />
		{/if}
		<OpenaiKey hasKey={data.settings._has_openai_api_key === "true"} />
		<CaliddaCredit settings={data.settings} />
	</div>
</Page>

<style>
	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}
</style>
