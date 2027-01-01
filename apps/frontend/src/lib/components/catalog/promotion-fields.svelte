<script lang="ts">
import {
  describeRule,
  type Product,
  type PromotionKind,
  type StockRow,
} from "@vendeya/types";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { DateField } from "@risinghq/ui/svelte/date-field";
import { TextField } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import {
  draftRule,
  FIRST_UNITS,
  type PromotionDraft,
  type PromotionProblems,
  promotionExample,
} from "#lib/utils/promotion-draft.js";
import PromotionProducts from "./promotion-products.svelte";

type Props = {
  draft: PromotionDraft;
  problems?: PromotionProblems;
  products: Product[];
  stock: StockRow[];
  /** Only a saved promotion can be paused. */
  canPause?: boolean;
};

let {
  draft = $bindable(),
  problems = $bindable({}),
  products,
  stock,
  canPause = false,
}: Props = $props();

const KINDS: { value: PromotionKind; label: string }[] = [
  { value: "percent", label: "Porcentaje" },
  { value: "bundle", label: "Pack" },
  { value: "take_pay", label: "3x2" },
];

const REACHES = [
  { value: "some", label: "Algunos productos" },
  { value: "all", label: "Todo el catálogo" },
];

const rule = $derived(draftRule(draft));
const example = $derived(promotionExample(draft, stock));

function setKind(kind: PromotionKind) {
  draft.kind = kind;
  draft.units = FIRST_UNITS[kind];
  problems = {};
}
</script>

<div class="fields">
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

	{#if canPause}
		<Checkbox bind:checked={draft.isActive}>Activa</Checkbox>
	{/if}

	<div class="preview" aria-live="polite">
		{#if rule}
			<p>El asistente la ofrecerá como <strong>{describeRule(rule)}</strong>.</p>
			{#if example}<p data-warning={example.warns ? "" : undefined}>{example.text}</p>{/if}
		{/if}
	</div>
</div>

<style>
	.fields {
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
