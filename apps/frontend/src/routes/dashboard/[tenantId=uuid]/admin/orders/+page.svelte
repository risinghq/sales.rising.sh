<script lang="ts">
import AdminTabs from "#lib/components/admin/admin-tabs.svelte";
import DeliveryZones from "#lib/components/orders/delivery-zones.svelte";
import PaymentMethods from "#lib/components/orders/payment-methods.svelte";
import TaypiConnection from "#lib/components/orders/taypi-connection.svelte";
import Page from "#lib/components/shared/page.svelte";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();
</script>

<Page icon="sliders" title="Administración" width="narrow">
	<AdminTabs />

	<div class="parts">
		<DeliveryZones zones={data.zones} />
		<PaymentMethods methods={data.methods} />
		<TaypiConnection status={data.taypi} />
	</div>
</Page>

<style>
	.parts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}
</style>
