<script lang="ts">
import HistoryFeed from "#lib/components/history/history-feed.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page
	title="Historial"
	note="Lo que se cambió fuera de los negocios: ajustes de la plataforma, cuentas y tokens."
	width="narrow"
>
	<HistoryFeed
		latest={data.entries}
		endpoint="/api/platform/history"
		place={{ platform: true }}
	/>
</Page>
