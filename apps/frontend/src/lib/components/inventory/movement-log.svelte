<script lang="ts">
import type { StockLocation, StockMovement, StockRow } from "@vendeya/types";
import type { Snippet } from "svelte";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { formatRecent } from "#lib/utils/formatters.js";
import { movementLabels, variantLabel } from "#lib/utils/stock.js";

type Props = {
  views: Snippet;
  movements: StockMovement[];
  rows: StockRow[];
  locations: StockLocation[];
};

let { views, movements, rows, locations }: Props = $props();

const variantNames = $derived(
  new Map(rows.map((row) => [row.variant_id, variantLabel(row)])),
);
const locationNames = $derived(
  new Map(locations.map(({ id, name }) => [id, name])),
);

const locationColumn: Column<StockMovement> = {
  key: "location_id",
  header: "Ubicación",
  cell: locationCell,
};
const columns = $derived<Column<StockMovement>[]>([
  { key: "variant_id", header: "Producto", line: 1, cell: variantCell },
  { key: "kind", header: "Movimiento", line: 2, cell: kindCell },
  { key: "note", header: "Nota", cell: noteCell },
  ...(locations.length > 1 ? [locationColumn] : []),
  { key: "created_at", header: "Fecha", line: 2, align: "end", cell: dateCell },
  {
    key: "quantity",
    header: "Unidades",
    line: 1,
    align: "end",
    cell: quantityCell,
  },
]);
</script>

<DataTable
	variant="flush"
	label="Últimos movimientos"
	{views}
	rows={movements}
	{columns}
	rowKey={({ id }) => id}
	stack
	{empty}
/>

{#snippet empty()}
	<EmptyState title="Todavía no hay movimientos" description="Cada entrada, salida o ajuste queda aquí. Un error se corrige con otro movimiento." />
{/snippet}

{#snippet variantCell({ variant_id }: StockMovement)}{variantNames.get(variant_id) ?? "–"}{/snippet}

{#snippet kindCell({ kind }: StockMovement)}{movementLabels[kind]}{/snippet}

{#snippet noteCell({ note }: StockMovement)}{note ?? "–"}{/snippet}

{#snippet locationCell({ location_id }: StockMovement)}{locationNames.get(location_id) ?? "–"}{/snippet}

{#snippet dateCell({ created_at }: StockMovement)}{formatRecent(created_at)}{/snippet}

{#snippet quantityCell({ kind, quantity }: StockMovement)}
	{kind === "receive" || (kind === "adjust" && quantity > 0) ? "+" : ""}{quantity}
{/snippet}
