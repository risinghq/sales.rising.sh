<script lang="ts">
import BusinessTable from "#lib/components/reports/business-table.svelte";
import ReportOverview from "#lib/components/reports/report-overview.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page title="Reportes">
	<div class="report">
		<div><ReportOverview summary={data.summary} days={data.days} /></div>

		<RecordSection title="Por negocio">
			<BusinessTable businesses={data.summary.businesses ?? []} days={data.days} />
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
