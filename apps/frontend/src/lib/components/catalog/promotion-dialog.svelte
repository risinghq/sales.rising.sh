<script lang="ts">
import {
  describeRule,
  type Product,
  type Promotion,
  type StockRow,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import { fetchApi } from "#lib/utils/api.js";
import {
  promotionBody,
  promotionDraft,
  type PromotionProblems,
  promotionProblems,
} from "#lib/utils/promotion-draft.js";
import PromotionFields from "./promotion-fields.svelte";

type Props = {
  open: boolean;
  /** The promotion being changed, or null for a new one. */
  promotion: Promotion | null;
  products: Product[];
  stock: StockRow[];
};

let { open = $bindable(), promotion, products, stock }: Props = $props();

const formId = $props.id();

let draft = $state(promotionDraft(null));
let problems = $state<PromotionProblems>({});
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = promotionDraft(promotion);
    problems = {};
  });
});

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  problems = promotionProblems(draft);
  const body = promotionBody(draft);
  if (!body || Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    await fetchApi(
      promotion ? `/api/promotions/${promotion.id}` : "/api/promotions",
      {
        method: promotion ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    await invalidateAll();
    toast.success(promotion ? "Promoción guardada" : "Promoción creada");
    open = false;
  } catch {
    toast.error("No se pudo guardar la promoción");
  } finally {
    isSaving = false;
  }
}

async function remove({ id }: Promotion): Promise<boolean> {
  try {
    await fetchApi(`/api/promotions/${id}`, { method: "DELETE" });
    await invalidateAll();
    toast.success("Promoción eliminada");
    open = false;
    return true;
  } catch {
    toast.error("No se pudo eliminar la promoción");
    return false;
  }
}
</script>

<Dialog bind:open title={promotion ? "Editar promoción" : "Nueva promoción"} closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<PromotionFields bind:draft bind:problems {products} {stock} canPause={promotion !== null} />
	</form>

	{#snippet actions()}
		{#if promotion}
			<ConfirmDialog
				action="Eliminar"
				title="¿Eliminar la promoción {describeRule(promotion)}?"
				description="Los pedidos que ya la usaron conservan su descuento."
				onconfirm={async () => (promotion ? remove(promotion) : false)}
			/>
		{/if}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Guardar</Button>
	{/snippet}
</Dialog>
