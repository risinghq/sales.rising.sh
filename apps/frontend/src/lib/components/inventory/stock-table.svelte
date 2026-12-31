<script lang="ts">
import type { StockLocation, StockRow } from "@vendeya/types";
import { LinkButton } from "@risinghq/ui/svelte/button";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import { Select } from "@risinghq/ui/svelte/select";
import type { Snippet } from "svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatCents } from "#lib/utils/money.js";
import { searchable } from "#lib/utils/search-text.js";
import { variantLabel } from "#lib/utils/stock.js";

type Props = {
  views: Snippet;
  rows: StockRow[];
  locations: StockLocation[];
  /** The location counted, or null for all of them together. */
  locationId: string | null;
  isPending: boolean;
  onlocation: (locationId: string | null) => void;
  /** Runs when a row is opened, for someone who can change its stock. */
  onopen?: (row: StockRow) => void;
};

let {
  views,
  rows,
  locations,
  locationId,
  isPending,
  onlocation,
  onopen,
}: Props = $props();

const ALL = "all";

const locationOptions = $derived([
  { value: ALL, label: "Todas las ubicaciones" },
  ...locations.map(({ id, name }) => ({ value: id, label: name })),
]);

const columns: Column<StockRow>[] = [
  {
    key: "product_name",
    header: "Producto",
    line: 1,
    cell: nameCell,
    sort: (a, b) => variantLabel(a).localeCompare(variantLabel(b), "es"),
  },
  { key: "sku", header: "SKU", line: 2 },
  {
    key: "price_cents",
    header: "Precio",
    align: "end",
    cell: priceCell,
    sort: true,
  },
  { key: "on_hand", header: "En mano", align: "end", sort: true },
  {
    key: "reserved",
    header: "Reservado",
    line: 2,
    align: "end",
    cell: reservedCell,
    sort: true,
  },
  {
    key: "available",
    header: "Disponible",
    line: 1,
    align: "end",
    cell: availableCell,
    sort: true,
  },
];

function matches(row: StockRow, query: string) {
  return searchable(`${variantLabel(row)} ${row.sku}`).includes(
    searchable(query.trim()),
  );
}
</script>

<DataTable
	variant="flush"
	{views}
	label="Stock"
	{rows}
	{columns}
	rowKey={(row) => row.variant_id}
	onRowOpen={onopen}
	search={matches}
	searchPlaceholder="Buscar por producto o SKU"
	filters={locations.length > 1 ? locationFilter : undefined}
	pageSize={25}
	pending={isPending}
	stack
	{empty}
/>

{#snippet locationFilter()}
	<Select
		aria-label="Ubicación"
		options={locationOptions}
		value={locationId ?? ALL}
		onValueChange={(value) => onlocation(value === ALL ? null : value)}
	/>
{/snippet}

{#snippet nameCell(row: StockRow)}{variantLabel(row)}{/snippet}

{#snippet priceCell({ price_cents }: StockRow)}S/ {formatCents(price_cents)}{/snippet}

{#snippet reservedCell({ reserved }: StockRow)}
	<span class={{ none: reserved === 0 }}>{reserved} <span class="unit">{reserved === 1 ? "reservado" : "reservados"}</span></span>
{/snippet}

{#snippet availableCell({ available }: StockRow)}
	{#if available > 0}
		<span class="available">{available} <span class="unit">{available === 1 ? "disponible" : "disponibles"}</span></span>
	{:else}
		<Badge tone="danger">Agotado</Badge>
	{/if}
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún producto coincide con “{query}”" description="Prueba con otra parte del nombre o del SKU." />
	{:else}
		<EmptyState title="Todavía no hay productos con stock" description="El stock se lleva por variante. Crea un producto y agrégale al menos una variante con su SKU.">
			{#snippet actions()}
				<LinkButton href={businessPath("/catalog")}>Ir al catálogo</LinkButton>
			{/snippet}
		</EmptyState>
	{/if}
{/snippet}

<style>
	.available {
		font-weight: var(--weight-medium);
	}

	/* The heading names the number; a stacked row has no heading. */
	@container table (width >= 40rem) {
		.unit {
			display: none;
		}
	}

	@container table (width < 40rem) {
		.none {
			display: none;
		}
	}
</style>
