<script lang="ts">
import CreditProvider from "#lib/components/platform/credit-provider.svelte";
import PowerBiReport from "#lib/components/platform/power-bi-report.svelte";
import Page from "#lib/components/shared/page.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import SettingRows from "#lib/components/shared/setting-rows.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<Page title="Ajustes" width="narrow" note="Estos valores valen para todos los negocios.">
	<div class="sections">
		<RecordSection title="Proveedores de crédito">
			<SettingRows>
				<CreditProvider
					name="FNB (Cálidda)"
					setting="force_fnb_down"
					isSuspended={data.settings.force_fnb_down === "true"}
				/>
				<CreditProvider
					name="GASO (Power BI)"
					setting="force_gaso_down"
					isSuspended={data.settings.force_gaso_down === "true"}
				/>
			</SettingRows>
		</RecordSection>

		<PowerBiReport settings={data.settings} />
	</div>
</Page>

<style>
	.sections {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
	}
</style>
