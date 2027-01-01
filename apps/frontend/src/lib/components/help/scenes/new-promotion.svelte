<script lang="ts">
import PromotionFields from "#lib/components/catalog/promotion-fields.svelte";
import { PROMOTIONS, STOCK } from "#lib/help/sample-records.js";
import { SAMPLE_PRODUCTS } from "#lib/marketing/sample-shop.js";
import { promotionDraft } from "#lib/utils/promotion-draft.js";
import SceneWindow from "../scene-window.svelte";

let draft = $state(
  promotionDraft(PROMOTIONS.find(({ kind }) => kind === "percent")!),
);
</script>

<SceneWindow title="Nueva promoción" confirm="Guardar">
	<PromotionFields bind:draft products={SAMPLE_PRODUCTS.slice(0, 4)} stock={STOCK} />
</SceneWindow>
