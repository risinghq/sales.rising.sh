<script lang="ts">
import MovementFields from "#lib/components/inventory/movement-fields.svelte";
import { LOCATIONS, STOCK } from "#lib/help/sample-records.js";
import type { MovementDraft } from "#lib/utils/stock.js";
import SceneWindow from "../scene-window.svelte";

let draft = $state<MovementDraft>({
  variantId: "POLO-ROJO-M",
  change: "receive",
  quantity: 12,
  locationId: "gamarra",
  note: "Pedido al taller, enero",
});
</script>

<SceneWindow title="Registrar movimiento" confirm="Registrar">
	<MovementFields bind:draft rows={STOCK} locations={LOCATIONS} />
</SceneWindow>
