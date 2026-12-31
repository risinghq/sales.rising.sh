<script lang="ts">
import type { MessageTemplate } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import type { Snippet } from "svelte";
import { searchable } from "#lib/utils/search-text.js";
import {
  CATEGORY_LABEL,
  languageLabel,
  readableName,
  TEMPLATE_STATUS,
} from "./labels.js";

type Props = {
  views: Snippet;
  rows: MessageTemplate[];
  onopen: (template: MessageTemplate) => void;
};

let { views, rows, onopen }: Props = $props();

const columns: Column<MessageTemplate>[] = [
  { key: "name", header: "Plantilla", line: 1, cell: nameCell },
  { key: "body", header: "Mensaje", line: 2, cell: bodyCell },
  { key: "category", header: "Tipo", cell: categoryCell },
  { key: "language", header: "Idioma", cell: languageCell },
  {
    key: "status",
    header: "Estado",
    line: 1,
    align: "end",
    cell: statusCell,
  },
];

const matches = (row: MessageTemplate, query: string) =>
  searchable(`${readableName(row.name)} ${row.body}`).includes(
    searchable(query.trim()),
  );
</script>

<DataTable
	variant="flush"
	{views}
	label="Plantillas"
	{rows}
	{columns}
	rowKey={(row) => row.id}
	onRowOpen={onopen}
	search={matches}
	searchPlaceholder="Buscar plantilla"
	pageSize={25}
	stack
	{empty}
/>

{#snippet nameCell({ name }: MessageTemplate)}{readableName(name)}{/snippet}
{#snippet bodyCell({ body }: MessageTemplate)}<span class="body">{body}</span>{/snippet}
{#snippet categoryCell({ category }: MessageTemplate)}{CATEGORY_LABEL[category]}{/snippet}
{#snippet languageCell({ language }: MessageTemplate)}{languageLabel(language)}{/snippet}
{#snippet statusCell({ status }: MessageTemplate)}
	<Badge tone={TEMPLATE_STATUS[status].tone}>{TEMPLATE_STATUS[status].label}</Badge>
{/snippet}

{#snippet empty(query: string)}
	{#if query}
		<EmptyState title="Ninguna plantilla coincide con “{query}”" description="Prueba con otra palabra del mensaje." />
	{:else}
		<EmptyState
			title="Todavía no tienes plantillas"
			description="WhatsApp pide un mensaje aprobado por Meta para escribirle a un cliente que no te ha escrito en 24 horas. Registra el primero y Meta lo revisa."
		/>
	{/if}
{/snippet}

<style>
	.body {
		display: block;
		overflow: hidden;
		color: var(--fg-muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@container table (width >= 40rem) {
		.body {
			max-width: 28rem;
		}
	}
</style>
