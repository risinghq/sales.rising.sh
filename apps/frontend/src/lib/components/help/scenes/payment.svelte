<script lang="ts">
import PaymentFields, {
  type PaymentForm,
} from "#lib/components/orders/payment-fields.svelte";
import { METHODS } from "#lib/help/sample-records.js";
import SceneWindow from "../scene-window.svelte";

let form = $state<PaymentForm>({
  amount: "99.90",
  methodId: "yape",
  reference: "04518827",
});
</script>

<SceneWindow title="Registrar pago" cancel="Volver" confirm="Registrar pago">
	<PaymentFields bind:form problems={{}} methods={METHODS} />
</SceneWindow>
