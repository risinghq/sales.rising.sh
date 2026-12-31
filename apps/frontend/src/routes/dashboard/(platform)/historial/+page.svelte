<script lang="ts">
import HistoryFeed from "#lib/components/history/history-feed.svelte";
import Page from "#lib/components/shared/page.svelte";
</script>

<Page
	title="Historial"
	note="Lo que se cambió fuera de los negocios: ajustes de la plataforma, cuentas y tokens."
>
	<HistoryFeed endpoint="/api/platform/history" place={{ platform: true }} />
</Page>
