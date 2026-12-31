<script lang="ts">
import type { Product, ProductStatus } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import { Select } from "@risinghq/ui/svelte/select";
import { PRODUCT_STATUS } from "#lib/catalog/product-status.js";
import Icon from "#lib/components/ui/icon.svelte";
import CatalogTabs from "./catalog-tabs.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { pluralize } from "#lib/utils/formatters.js";
import { searchable } from "#lib/utils/search-text.js";

type Props = { products: Product[] };

let { products }: Props = $props();

const ALL = "all";

let status = $state<ProductStatus | typeof ALL>(ALL);

const shown = $derived(
  status === ALL
    ? products
    : products.filter((product) => product.status === status),
);

const statusOptions = [
  { value: ALL, label: "Todos los estados" },
  ...Object.entries(PRODUCT_STATUS).map(([value, { label }]) => ({
    value,
    label,
  })),
];

const columns: Column<Product>[] = [
  { key: "name", header: "Producto", line: 1, cell: nameCell, sort: true },
  { key: "category", header: "Categoría", line: 2, sort: true },
  { key: "brand", header: "Marca", cell: brandCell, sort: true },
  {
    key: "variant_count",
    header: "Variantes",
    line: 2,
    align: "end",
    cell: variantsCell,
    sort: true,
  },
  { key: "status", header: "Estado", line: 1, align: "end", cell: statusCell },
];

function matches(product: Product, query: string) {
  const { name, category, brand, model } = product;

  return searchable([name, category, brand, model].join(" ")).includes(
    searchable(query.trim()),
  );
}
</script>

<DataTable
	variant="flush"
	label="Productos"
	{views}
	rows={shown}
	{columns}
	rowKey={(product) => product.id}
	rowHref={(product) => businessPath(`/catalog/inventory/${product.id}`)}
	search={matches}
	searchPlaceholder="Buscar nombre o categoría"
	filters={statusFilter}
	pageSize={25}
	stack
	{empty}
/>

{#snippet views()}<CatalogTabs />{/snippet}

{#snippet statusFilter()}
	<Select
		aria-label="Estado"
		options={statusOptions}
		value={status}
		onValueChange={(value) => { status = (value ?? ALL) as typeof status; }}
	/>
{/snippet}

{#snippet nameCell({ name, cover_url }: Product)}
	<span class="name">
		{#if cover_url}
			<img src={cover_url} alt="" loading="lazy" />
		{:else}
			<span class="no-photo"><Icon name="box" /></span>
		{/if}
		{name}
	</span>
{/snippet}

{#snippet brandCell({ brand, model }: Product)}
	{[brand, model].filter(Boolean).join(" ") || "–"}
{/snippet}

{#snippet variantsCell({ variant_count = 0 }: Product)}
	{variant_count} <span class="unit">{pluralize(variant_count, "variante", "variantes")}</span>
{/snippet}

{#snippet statusCell(product: Product)}
	<Badge tone={PRODUCT_STATUS[product.status].tone}>{PRODUCT_STATUS[product.status].label}</Badge>
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ningún producto coincide con “{query}”" description="Prueba con otra parte del nombre, la categoría o la marca." />
	{:else if status !== ALL}
		<EmptyState title="Ningún producto en este estado" description="Elige otro estado para ver el resto del catálogo." />
	{:else}
		<EmptyState title="Todavía no hay productos" description="Crea el primero con “Nuevo producto” o sube tu lista con “Importar”." />
	{/if}
{/snippet}

<style>
	.name {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		vertical-align: middle;
	}

	img,
	.no-photo {
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--radius-sm);
	}

	img {
		object-fit: cover;
	}

	.no-photo {
		display: grid;
		place-items: center;
		background: var(--surface-sunken);
		color: var(--fg-subtle);

		:global(svg) {
			width: 0.875rem;
			height: 0.875rem;
		}
	}

	/* The heading names the number; a stacked row has no heading. */
	@container table (width >= 40rem) {
		.unit {
			display: none;
		}
	}
</style>
