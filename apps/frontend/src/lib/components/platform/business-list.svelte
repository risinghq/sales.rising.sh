<script lang="ts" module>
import type { BusinessKind, Plan } from "@vendeya/types";

export type Business = {
  id: string;
  name: string;
  business_kind: BusinessKind | null;
  plan: Plan;
};
</script>

<script lang="ts">
import { PLAN_NAMES } from "@vendeya/types";
import { DataTable, type Column } from "@risinghq/ui/svelte/data-table";
import { BUSINESS_KIND_PROFILES } from "#lib/catalog/business-kinds.js";
import { searchable } from "#lib/utils/search-text.js";

let { businesses }: { businesses: Business[] } = $props();

const kindOf = ({ business_kind: kind }: Business) =>
  kind ? BUSINESS_KIND_PROFILES[kind].label : "";
const columns: Column<Business>[] = [
  { key: "name", header: "Negocio", sort: true, line: 1 },
  { key: "business_kind", header: "Vende", cell: kindCell, line: 2 },
  { key: "plan", header: "Plan", cell: planCell, sort: true, line: 1 },
];
</script>

{#snippet kindCell(business: Business)}
	{kindOf(business) || "Sin elegir"}
{/snippet}

{#snippet planCell(business: Business)}{PLAN_NAMES[business.plan]}{/snippet}

<DataTable
	label="Negocios"
	rows={businesses}
	{columns}
	rowKey={({ id }) => id}
	rowHref={({ id }) => `/dashboard/${id}`}
	defaultSort={{ key: "name", dir: "ascending" }}
	pageSize={50}
	search={(business, query) => searchable(`${business.name} ${kindOf(business)}`).includes(searchable(query))}
	searchPlaceholder="Buscar un negocio"
	stack
>
	{#snippet empty(query)}
		{query ? `Ningún negocio coincide con "${query}".` : "Crea el primer negocio para empezar."}
	{/snippet}
</DataTable>
