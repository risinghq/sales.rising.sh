<script lang="ts">
import {
  describeRule,
  type Product,
  type Promotion,
  type PromotionKind,
  type StockRow,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { DateField } from "@risinghq/ui/svelte/date-field";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import PromotionProducts from "#lib/components/catalog/promotion-products.svelte";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import { fetchApi } from "#lib/utils/api.js";
import {
  draftRule,
  FIRST_UNITS,
  promotionBody,
  promotionDraft,
  promotionExample,
  type PromotionProblems,
  promotionProblems,
} from "#lib/utils/promotion-draft.js";

type Props = {
  open: boolean;
  /** The promotion being changed, or null for a new one. */
  promotion: Promotion | null;
  products: Product[];
  stock: StockRow[];
};

let { open = $bindable(), promotion, products, stock }: Props = $props();

const formId = $props.id();

const KINDS: { value: PromotionKind; label: string }[] = [
  { value: "percent", label: "Porcentaje" },
  { value: "bundle", label: "Pack" },
  { value: "take_pay", label: "3x2" },
];

const REACHES = [
  { value: "some", label: "Algunos productos" },
  { value: "all", label: "Todo el catálogo" },
];

let draft = $state(promotionDraft(null));
let problems = $state<PromotionProblems>({});
let isSaving = $state(false);

const rule = $derived(draftRule(draft));
const example = $derived(promotionExample(draft, stock));

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = promotionDraft(promotion);
    problems = {};
  });
});

function setKind(kind: PromotionKind) {
  draft.kind = kind;
  draft.units = FIRST_UNITS[kind];
  problems = {};
}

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
		<SegmentedControl aria-label="Tipo de promoción" options={KINDS} value={draft.kind} onValueChange={(kind) => setKind(kind as PromotionKind)} />

		<div class="pair">
			{#if draft.kind === "percent"}
				<NumberField label="Descuento (%)" bind:value={draft.percent} min={1} max={99} error={problems.percent} />
				<NumberField label="Desde cuántas unidades" bind:value={draft.units} min={1} error={problems.units} />
			{:else if draft.kind === "bundle"}
				<NumberField label="Unidades" bind:value={draft.units} min={2} error={problems.units} />
				<TextField label="Precio por todas (S/)" bind:value={draft.price} inputmode="decimal" autocomplete="off" placeholder="80.00" error={problems.price} />
			{:else}
				<NumberField label="Se lleva" bind:value={draft.units} min={2} error={problems.units} />
				<NumberField label="Paga" bind:value={draft.payUnits} min={1} error={problems.payUnits} />
			{/if}
		</div>

		<SegmentedControl
			aria-label="Qué productos la tienen"
			options={REACHES}
			value={draft.coversAll ? "all" : "some"}
			onValueChange={(reach) => { draft.coversAll = reach === "all"; }}
		/>
		{#if !draft.coversAll}
			<PromotionProducts {products} bind:chosen={draft.productIds} problem={problems.products} />
		{/if}

		<div class="pair">
			<DateField label="Empieza (opcional)" bind:value={draft.startsOn} />
			<DateField label="Termina (opcional)" bind:value={draft.endsOn} error={problems.endsOn} />
		</div>

		{#if promotion}
			<Checkbox bind:checked={draft.isActive}>Activa</Checkbox>
		{/if}

		<div class="preview" aria-live="polite">
			{#if rule}
				<p>El asistente la ofrecerá como <strong>{describeRule(rule)}</strong>.</p>
				{#if example}<p data-warning={example.warns ? "" : undefined}>{example.text}</p>{/if}
			{/if}
		</div>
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

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr));
		align-items: start;
		gap: var(--space-4);
	}

	.preview {
		color: var(--fg-muted);
		font-size: var(--text-sm);

		&:empty {
			display: none;
		}
	}

	strong {
		color: var(--fg);
		font-weight: var(--weight-medium);
	}

	[data-warning] {
		color: var(--warning);
	}
</style>
