<script lang="ts">
import PromotionTable from "#lib/components/catalog/promotion-table.svelte";
import { PROMOTIONS } from "#lib/help/sample-records.js";
import { SAMPLE_PRODUCTS } from "#lib/marketing/sample-shop.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Promociones" section="Catálogo" icon="box">
	<PromotionTable promotions={PROMOTIONS} products={SAMPLE_PRODUCTS} />
</SceneSheet>
