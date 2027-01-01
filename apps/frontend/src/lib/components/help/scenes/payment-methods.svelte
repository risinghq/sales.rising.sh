<script lang="ts">
import DeliveryZones from "#lib/components/orders/delivery-zones.svelte";
import PaymentMethods from "#lib/components/orders/payment-methods.svelte";
import { METHODS, ZONES } from "#lib/help/sample-records.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Entregas y pagos" section="Administración" icon="truck">
	<div class="lists">
		<DeliveryZones zones={ZONES} />
		<PaymentMethods methods={METHODS} />
	</div>
</SceneSheet>

<style>
	.lists {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
	}
</style>
