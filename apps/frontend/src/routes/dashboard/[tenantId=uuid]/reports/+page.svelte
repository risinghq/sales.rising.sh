<script lang="ts">
import AdTable from "#lib/components/reports/ad-table.svelte";
import ReportExports from "#lib/components/reports/report-exports.svelte";
import ReportOverview from "#lib/components/reports/report-overview.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page icon="chart" title="Reportes">
	<div class="report">
		<div><ReportOverview summary={data.summary} days={data.days} /></div>

		<RecordSection title="Anuncios" summary="Pedidos de clientes que llegaron por un anuncio, y lo que ya pagaron">
			<AdTable ads={data.summary.ads} />
		</RecordSection>

		<RecordSection title="Descargar en Excel">
			<ReportExports days={data.days} />
		</RecordSection>
	</div>
</Page>

<style>
	.report {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-10);
	}
</style>
