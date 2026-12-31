<script lang="ts">
import type { CampaignSummary } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import type { Snippet } from "svelte";
import { formatDateTime, formatRecent } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { searchable } from "#lib/utils/search-text.js";
import { CAMPAIGN_STATUS, readableName } from "./labels.js";

type Props = {
  views: Snippet;
  rows: CampaignSummary[];
  onopen: (campaign: CampaignSummary) => void;
  /** What the list says before the first campaign. */
  first: Snippet;
};

let { views, rows, onopen, first }: Props = $props();

/** The counts sit beside the campaign, since a column names a field of its row. */
type Row = CampaignSummary & CampaignSummary["results"];

const table = $derived(rows.map((row): Row => ({ ...row, ...row.results })));

const columns: Column<Row>[] = [
  { key: "name", header: "Campaña", line: 1, cell: nameCell },
  { key: "status", header: "Estado", line: 1, align: "end", cell: statusCell },
  { key: "sent_at", header: "Fecha", line: 2, cell: dateCell },
  { key: "delivered", header: "Entregados", align: "end", cell: deliveredCell },
  { key: "read", header: "Leídos", align: "end", cell: readCell },
  { key: "replied", header: "Respondieron", align: "end", cell: repliedCell },
  { key: "orders", header: "Ventas", line: 2, align: "end", cell: salesCell },
];

/** A campaign that never left has no numbers to show. */
const hasLeft = ({ status }: CampaignSummary) =>
  status === "sending" || status === "sent";

const matches = (row: Row, query: string) =>
  searchable(`${row.name} ${readableName(row.template_name ?? "")}`).includes(
    searchable(query.trim()),
  );
</script>

<DataTable
	variant="flush"
	{views}
	label="Campañas"
	rows={table}
	{columns}
	rowKey={(row) => row.id}
	onRowOpen={onopen}
	search={matches}
	searchPlaceholder="Buscar campaña"
	pageSize={25}
	stack
	{empty}
/>

{#snippet nameCell(row: Row)}{row.name}{/snippet}

{#snippet statusCell({ status }: CampaignSummary)}
	<Badge tone={CAMPAIGN_STATUS[status].tone}>{CAMPAIGN_STATUS[status].label}</Badge>
{/snippet}

{#snippet dateCell({ scheduled_at, sent_at, created_at }: CampaignSummary)}
	{const date = $derived(sent_at ?? scheduled_at ?? created_at)}
	<time datetime={new Date(date).toISOString()} title={formatDateTime(date)}>
		{date > Date.now() ? formatDateTime(date) : formatRecent(date)}
	</time>
{/snippet}

{#snippet count(row: Row, value: number)}
	{#if hasLeft(row)}{value}{:else}<span class="none">–</span>{/if}
{/snippet}

{#snippet deliveredCell(row: Row)}
	{@render count(row, row.delivered)}
	{#if hasLeft(row)}<span class="none">de {row.targeted}</span>{/if}
{/snippet}
{#snippet readCell(row: Row)}{@render count(row, row.read)}{/snippet}
{#snippet repliedCell(row: Row)}{@render count(row, row.replied)}{/snippet}

{#snippet salesCell({ orders, orders_total_cents }: Row)}
	{#if orders > 0}S/ {formatCents(orders_total_cents)}{:else}<span class="none">–</span>{/if}
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ninguna campaña coincide con “{query}”" description="Prueba con otro nombre." />
	{:else}
		{@render first()}
	{/if}
{/snippet}

<style>
	.none {
		color: var(--fg-subtle);
	}
</style>
