<script lang="ts">
import { page } from "$app/state";
import HistoryFeed from "#lib/components/history/history-feed.svelte";
import Page from "#lib/components/shared/page.svelte";

const tenantId = $derived(page.params.tenantId ?? "");
</script>

<Page title="Historial">
	{#key tenantId}
		<HistoryFeed endpoint="/api/history" place={{ tenantId }} />
	{/key}
</Page>
