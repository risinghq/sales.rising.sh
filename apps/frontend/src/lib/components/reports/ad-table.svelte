<script lang="ts">
import type { ReportAd } from "@vendeya/types";
import { type Column, DataTable } from "@risinghq/ui/svelte/data-table";
import { count, counted, soles } from "./amounts.js";

let { ads }: { ads: ReportAd[] } = $props();

const columns: Column<ReportAd>[] = [
  { key: "headline", header: "Anuncio", line: 1, cell: nameCell },
  {
    key: "conversations",
    header: "Conversaciones",
    line: 2,
    align: "end",
    sort: true,
    cell: conversationsCell,
  },
  {
    key: "orders",
    header: "Pedidos",
    line: 2,
    align: "end",
    sort: true,
    cell: ordersCell,
  },
  {
    key: "paidCents",
    header: "Pagado",
    line: 1,
    align: "end",
    sort: true,
    cell: paidCell,
  },
];
</script>

{#if ads.length > 0}
	<DataTable label="Anuncios" rows={ads} {columns} rowKey={(ad) => ad.sourceId} stack />
{:else}
	<p>Ningún cliente llegó por un anuncio en este periodo.</p>
{/if}

<!-- Meta sends no headline for some ads, so the id stands in. -->
{#snippet nameCell({ headline, sourceId }: ReportAd)}{headline ?? sourceId}{/snippet}

{#snippet conversationsCell({ conversations }: ReportAd)}
	<span class="wide">{count(conversations)}</span>
	<span class="stacked">{counted(conversations, "conversación", "conversaciones")}</span>
{/snippet}

{#snippet ordersCell({ orders }: ReportAd)}
	<span class="wide">{count(orders)}</span>
	<span class="stacked">{counted(orders, "pedido", "pedidos")}</span>
{/snippet}

{#snippet paidCell({ paidCents }: ReportAd)}{soles(paidCents)}{/snippet}

<style>
	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.wide {
		display: none;
	}

	/* The header names the number, until the row stacks and loses it. */
	@container table (width >= 40rem) {
		.wide {
			display: inline;
		}

		.stacked {
			display: none;
		}
	}
</style>
