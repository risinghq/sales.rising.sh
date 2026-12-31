<script lang="ts" module>
import type { BusinessKind } from "@vendeya/types";

export type Business = {
  id: string;
  name: string;
  business_kind: BusinessKind | null;
  ai_configured: boolean;
};
</script>

<script lang="ts">
import { DataTable, type Column } from "@risinghq/ui/svelte/data-table";
import { Badge } from "@risinghq/ui/svelte/elements";
import { BUSINESS_KIND_PROFILES } from "#lib/catalog/business-kinds.js";
import { searchable } from "#lib/utils/search-text.js";

let { businesses }: { businesses: Business[] } = $props();

const kindOf = ({ business_kind: kind }: Business) =>
  kind ? BUSINESS_KIND_PROFILES[kind].label : "";
const columns: Column<Business>[] = [
  { key: "name", header: "Negocio", sort: true, line: 1 },
  { key: "business_kind", header: "Vende", cell: kindCell, line: 2 },
  { key: "ai_configured", header: "Asistente", cell: assistantCell, line: 1 },
];
</script>

{#snippet kindCell(business: Business)}
	{kindOf(business) || "Sin elegir"}
{/snippet}

{#snippet assistantCell(business: Business)}
	{#if business.ai_configured}
		<Badge tone="success">Con clave</Badge>
	{:else}
		<Badge tone="warning">Sin clave de OpenAI</Badge>
	{/if}
{/snippet}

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
