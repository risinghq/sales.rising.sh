<script lang="ts">
import {
  describeRule,
  type Product,
  type Promotion,
  promotionState,
  type PromotionState,
} from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge } from "@risinghq/ui/svelte/elements";
import { formatDay, limaDateString } from "#lib/utils/formatters.js";

type Props = {
  promotions: Promotion[];
  products: Product[];
  /** Absent for a role that only reads them. */
  onopen?: (promotion: Promotion) => void;
};

let { promotions, products, onopen }: Props = $props();

const STATES: Record<
  PromotionState,
  { label: string; tone?: "success" | "info" | "warning" }
> = {
  active: { label: "Activa", tone: "success" },
  scheduled: { label: "Programada", tone: "info" },
  paused: { label: "Pausada", tone: "warning" },
  ended: { label: "Terminada" },
};

const today = limaDateString();
const names = $derived(new Map(products.map(({ id, name }) => [id, name])));

const columns: Column<Promotion>[] = [
  { key: "kind", header: "Promoción", line: 1, cell: ruleCell },
  { key: "product_ids", header: "Productos", line: 2, cell: reachCell },
  { key: "starts_on", header: "Fechas", line: 2, cell: datesCell },
  {
    key: "is_active",
    header: "Estado",
    line: 1,
    align: "end",
    cell: stateCell,
  },
];

const stateOf = (row: Promotion) => STATES[promotionState(row, today)];

function reach({ covers_all, product_ids }: Promotion): string {
  if (covers_all) return "Todo el catálogo";
  if (product_ids.length === 0) return "Sus productos se eliminaron";

  const [first, ...others] = product_ids;
  const named = names.get(first!) ?? "Producto";
  return others.length > 0 ? `${named} y ${others.length} más` : named;
}

function dates({ starts_on, ends_on }: Promotion): string {
  if (starts_on && ends_on)
    return `Del ${formatDay(starts_on)} al ${formatDay(ends_on)}`;
  if (starts_on) return `Desde el ${formatDay(starts_on)}`;
  if (ends_on) return `Hasta el ${formatDay(ends_on)}`;
  return "Sin fecha de fin";
}
</script>

<DataTable
	label="Promociones"
	rows={promotions}
	{columns}
	rowKey={({ id }) => id}
	onRowOpen={onopen}
	pageSize={25}
	stack
/>

{#snippet ruleCell(row: Promotion)}{describeRule(row)}{/snippet}

{#snippet stateCell(row: Promotion)}
	<Badge tone={stateOf(row).tone}>{stateOf(row).label}</Badge>
{/snippet}

{#snippet reachCell(row: Promotion)}{reach(row)}{/snippet}

{#snippet datesCell(row: Promotion)}{dates(row)}{/snippet}
