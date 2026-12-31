<script lang="ts">
import type { StockRow } from "@vendeya/types";
import SearchPick from "#lib/components/shared/search-pick.svelte";
import { formatCents } from "#lib/utils/money.js";
import { variantLabel } from "#lib/utils/order-draft.js";
import { searchable } from "#lib/utils/search-text.js";

type Props = {
  /** Stock of the order's location. */
  rows: StockRow[];
  onadd: (row: StockRow) => void;
};

let { rows, onadd }: Props = $props();

const SHOWN = 8;

let query = $state("");

const matches = $derived.by(() => {
  const wanted = searchable(query.trim());
  if (!wanted) return [];

  return rows.filter(
    (row) =>
      row.is_active &&
      searchable(`${variantLabel(row)} ${row.sku}`).includes(wanted),
  );
});

const message = $derived.by(() => {
  if (!query.trim()) return undefined;
  if (matches.length === 0) return "Ningún producto activo coincide.";
  if (matches.length > SHOWN)
    return `Hay ${matches.length} que coinciden. Escribe más para encontrarlo.`;
  return undefined;
});

function add(row: StockRow) {
  onadd(row);
  query = "";
}
</script>

<SearchPick
	label="Agregar producto"
	placeholder="Nombre o SKU"
	bind:query
	results={matches.slice(0, SHOWN)}
	keyOf={(row) => row.variant_id}
	onpick={add}
	{message}
>
	{#snippet row(match)}
		<span>{variantLabel(match)}<small>{match.sku}</small></span>
		<span class="price">
			S/ {formatCents(match.price_cents)}
			<small data-out={match.available > 0 ? undefined : ""}>
				{match.available > 0 ? `${match.available} disponibles` : "Sin stock"}
			</small>
		</span>
	{/snippet}
</SearchPick>

<style>
	span {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.price {
		flex: none;
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	[data-out] {
		color: var(--danger);
	}
</style>
