<script lang="ts">
import type { ProductVariant, StockRow } from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge } from "@risinghq/ui/svelte/elements";
import RecordSection from "#lib/components/shared/record-section.svelte";
import type { BusinessKindProfile } from "#lib/catalog/business-kinds.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { pluralize } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import VariantDialog from "./variant-dialog.svelte";
import VariantGridDialog from "./variant-grid-dialog.svelte";

type Props = {
  productId: string;
  variants: ProductVariant[];
  /** The product's stock rows, summed over every location. */
  stock: StockRow[];
  canEdit: boolean;
  kind: BusinessKindProfile;
};

let { productId, variants, stock, canEdit, kind }: Props = $props();

let editing = $state.raw<ProductVariant | undefined>();
let isEditing = $state(false);
let isAddingMany = $state(false);

const available = $derived(
  new Map(stock.map((row) => [row.variant_id, row.available])),
);

const columns: Column<ProductVariant>[] = [
  { key: "name", header: "Variante", line: 1, cell: nameCell },
  { key: "sku", header: "SKU", line: 2 },
  {
    key: "price_cents",
    header: "Precio",
    line: 1,
    align: "end",
    cell: priceCell,
  },
  { key: "cost_cents", header: "Costo", align: "end", cell: costCell },
  { key: "id", header: "Disponible", line: 2, align: "end", cell: stockCell },
];

function edit(variant?: ProductVariant) {
  editing = variant;
  isEditing = true;
}
</script>

<RecordSection title="Variantes">
	{#if variants.length > 0}
		<DataTable
			label="Variantes"
			rows={variants}
			{columns}
			rowKey={(variant) => variant.id}
			onRowOpen={canEdit ? edit : undefined}
			pageSize={25}
			stack
		/>
	{:else}
		<p>Agrega al menos una variante, con su precio, para poder vender este producto.</p>
	{/if}

	{#if kind.variantHint}<p>{kind.variantHint}</p>{/if}

	<div class="actions">
		{#if canEdit}
			<Button size="sm" onclick={() => edit()}>Agregar variante</Button>
			<Button size="sm" variant="ghost" onclick={() => { isAddingMany = true; }}>Agregar varias</Button>
		{/if}
		{#if variants.length > 0}
			<LinkButton size="sm" variant="ghost" href={businessPath("/inventario")}>Ver inventario</LinkButton>
		{/if}
	</div>
</RecordSection>

<VariantDialog bind:open={isEditing} {productId} variant={editing} example={kind.variantExample} />
<VariantGridDialog bind:open={isAddingMany} {productId} {variants} {kind} />

{#snippet nameCell({ name, is_active }: ProductVariant)}
	{name ?? "Única"}
	{#if is_active === 0}<Badge>No se vende</Badge>{/if}
{/snippet}

{#snippet priceCell({ price_cents }: ProductVariant)}S/ {formatCents(price_cents)}{/snippet}

{#snippet costCell({ cost_cents }: ProductVariant)}{cost_cents === null ? "–" : `S/ ${formatCents(cost_cents)}`}{/snippet}

{#snippet stockCell({ id }: ProductVariant)}
	{available.get(id) ?? 0} <span class="unit">{pluralize(available.get(id) ?? 0, "disponible", "disponibles")}</span>
{/snippet}

<style>
	p {
		margin-block-start: var(--space-3);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-3);
	}

	/* The heading names the number; a stacked row has no heading. */
	@container table (width >= 40rem) {
		.unit {
			display: none;
		}
	}
</style>
