<script lang="ts">
import type { AssistantCall } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { Badge, EmptyState } from "@risinghq/ui/svelte/elements";
import AssistantTabs from "#lib/components/assistant/assistant-tabs.svelte";
import CallDrawer from "#lib/components/assistant/call-drawer.svelte";
import {
  callContact,
  callSeconds,
  callTokens,
} from "#lib/components/assistant/call.js";
import Page from "#lib/components/shared/page.svelte";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { ListView } from "#lib/state/list-view.svelte.js";
import { formatDateTime, formatRecent } from "#lib/utils/formatters.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const LOG = businessPath("/asistente/registro");

let opened = $state<AssistantCall | null>(null);

const view = new ListView({
  loaded: () => data.view,
  addressOf(params) {
    if (data.isFailed) params.set("fallaron", "1");
    return `${LOG}?${params}`;
  },
});

const results = $derived([
  { label: "Todas", href: LOG, isCurrent: !data.isFailed },
  { label: "Fallaron", href: `${LOG}?fallaron=1`, isCurrent: data.isFailed },
]);

const columns: Column<AssistantCall>[] = [
  { key: "phone_number", header: "Cliente", line: 1, cell: customerCell },
  { key: "status", header: "Resultado", line: 2, cell: statusCell },
  {
    key: "latency_ms",
    header: "Demora",
    line: 2,
    align: "end",
    cell: latencyCell,
  },
  { key: "tokens_total", header: "Tokens", align: "end", cell: tokensCell },
  { key: "created_at", header: "Hora", line: 1, align: "end", cell: timeCell },
];
</script>

<Page icon="bot" title="Asistente">
	<AssistantTabs />
	<QueueTabs label="Resultado" tabs={results} />

	{#key data.isFailed}
		<DataTable
			label="Respuestas del asistente"
			rows={data.calls}
			{columns}
			rowKey={(call) => call.id}
			onRowOpen={(call) => (opened = call)}
			total={data.total}
			pageSize={data.pageSize}
			view={view.current}
			onViewChange={view.show}
			pending={view.isPending}
			stack
			{empty}
		/>
	{/key}
</Page>

<CallDrawer bind:call={opened} />

{#snippet customerCell(call: AssistantCall)}{callContact(call)}{/snippet}

{#snippet statusCell(call: AssistantCall)}
	{#if call.status === "error"}
		<Badge tone="danger">Falló</Badge>
	{:else}
		<Badge tone="success">Respondió</Badge>
	{/if}
{/snippet}

{#snippet latencyCell(call: AssistantCall)}{callSeconds(call)}{/snippet}

{#snippet tokensCell(call: AssistantCall)}{callTokens(call)}{/snippet}

{#snippet timeCell(call: AssistantCall)}
	<time datetime={new Date(call.created_at).toISOString()} title={formatDateTime(call.created_at)}>
		{formatRecent(call.created_at)}
	</time>
{/snippet}

{#snippet empty()}
	{#if data.isFailed}
		<EmptyState title="Ninguna respuesta falló" description="Si el modelo no contesta, aquí verás el motivo." />
	{:else}
		<EmptyState title="El asistente todavía no ha respondido a nadie" description="Cada respuesta queda aquí con lo que leyó y lo que contestó." />
	{/if}
{/snippet}
