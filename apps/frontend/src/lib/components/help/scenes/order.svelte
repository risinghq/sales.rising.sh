<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import OrderLines from "#lib/components/orders/order-lines.svelte";
import OrderPayments from "#lib/components/orders/order-payments.svelte";
import OrderProgress from "#lib/components/orders/order-progress.svelte";
import Facts from "#lib/components/shared/facts.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { METHODS, ORDER_TO_PACK } from "#lib/help/sample-records.js";
import { formatPhone } from "#lib/utils/formatters.js";
import { orderLabel } from "#lib/utils/order-status.js";
import SceneSheet from "../scene-sheet.svelte";

const shipment = ORDER_TO_PACK.shipment!;
const delivery = [
  { label: "Recibe", value: shipment.recipient_name },
  { label: "Teléfono", value: formatPhone(shipment.recipient_phone ?? "") },
  {
    label: "Dirección",
    value: `${shipment.address_line}, ${shipment.district}`,
  },
  { label: "Zona", value: shipment.zone_name },
];
</script>

<SceneSheet title={orderLabel(ORDER_TO_PACK.number)} section="Pedidos" icon="bag">
	{#snippet actions()}<Button variant="primary" size="sm">Marcar empacado</Button>{/snippet}

	<div class="order">
		<OrderProgress status="confirmed" isPickup={false} />
		<OrderLines order={ORDER_TO_PACK} />
		<OrderPayments
			order={ORDER_TO_PACK}
			methods={METHODS}
			onadd={async () => true}
			ondecide={async () => {}}
		/>
		<RecordSection title="Entrega"><Facts facts={delivery} /></RecordSection>
	</div>
</SceneSheet>

<style>
	.order {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
	}
</style>
