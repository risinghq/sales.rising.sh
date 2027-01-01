<script lang="ts">
import ProductTable from "#lib/components/catalog/product-table.svelte";
import { SAMPLE_PRODUCTS } from "#lib/marketing/sample-shop.js";
import SceneSheet from "../scene-sheet.svelte";
</script>

<SceneSheet title="Catálogo" icon="box" isFlush>
	<ProductTable products={SAMPLE_PRODUCTS} />
</SceneSheet>
