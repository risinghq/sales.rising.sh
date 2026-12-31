<script lang="ts">
import ReportOverview from "#lib/components/reports/report-overview.svelte";
import Page from "#lib/components/shared/page.svelte";
</script>

<Page title="Reportes">

	<div class="flex flex-col gap-6">
		<ReportOverview scope="platform" />
	</div>
</Page>
