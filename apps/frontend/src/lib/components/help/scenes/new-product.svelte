<script lang="ts">
import { BUSINESS_KIND_PROFILES } from "#lib/catalog/business-kinds.js";
import ProductFields, {
  type ProductForm,
} from "#lib/components/catalog/product-fields.svelte";
import SceneWindow from "../scene-window.svelte";

let form = $state<ProductForm>({
  name: "Polo piqué rojo",
  category: "Polos",
  description: "Algodón piqué, cuello camisero. Talla normal.",
  brand: "Aurora",
  model: "",
  status: "active",
});
</script>

<SceneWindow title="Nuevo producto" confirm="Crear producto">
	<ProductFields bind:form problems={{}} kind={BUSINESS_KIND_PROFILES.clothing} />
</SceneWindow>
