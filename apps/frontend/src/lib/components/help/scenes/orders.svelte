<script lang="ts">
import OrderTable from "#lib/components/orders/order-table.svelte";
import { sampleOrders } from "#lib/marketing/sample-shop.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Pedidos" icon="bag" isFlush>
	<OrderTable rows={sampleOrders(null)} />
</SceneSheet>
