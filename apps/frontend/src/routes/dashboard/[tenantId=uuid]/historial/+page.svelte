<script lang="ts">
import HistoryFeed from "#lib/components/history/history-feed.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageProps } from "./$types";

let { data, params }: PageProps = $props();
</script>

<Page
	icon="activity"
	title="Historial"
	note="Lo que hizo el equipo, lo más reciente primero."
	width="narrow"
>
	{#key params.tenantId}
		<HistoryFeed
			latest={data.entries}
			endpoint="/api/history"
			place={{ tenantId: params.tenantId }}
		/>
	{/key}
</Page>
