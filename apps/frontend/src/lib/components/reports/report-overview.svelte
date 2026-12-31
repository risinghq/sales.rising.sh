<script lang="ts">
import type { ReportSummary } from "@vendeya/types";
import { BarChart, BarList } from "@risinghq/ui/svelte/chart";
import { EmptyState, Stat } from "@risinghq/ui/svelte/elements";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { formatDay } from "#lib/utils/formatters.js";
import { count, counted, dollars, soles } from "./amounts.js";
import { PERIODS } from "./period.js";

type Props = {
  summary: ReportSummary;
  /** How many days it covers, one of PERIODS. */
  days: number;
};

let { summary, days }: Props = $props();

const orders = $derived(summary.orders);
const ai = $derived(summary.ai);

const tabs = $derived(
  PERIODS.map((period) => ({
    label: period.label,
    href: `?dias=${period.days}`,
    isCurrent: period.days === days,
  })),
);

const bestDay = $derived(
  summary.days.reduce((best, day) =>
    day.revenueCents > best.revenueCents ? day : best,
  ),
);

const assistantShare = $derived(
  Math.round((orders.assistantRevenueCents / orders.revenueCents) * 100),
);

const products = $derived(
  summary.topProducts.map(({ name, quantity, revenueCents }) => ({
    name: `${name} · ${count(quantity)} u.`,
    value: revenueCents / 100,
  })),
);

const aiCalls = $derived(
  [
    counted(ai.calls, "llamada", "llamadas"),
    ai.errors > 0 && `${count(ai.errors)} con error`,
    ai.unpricedCalls > 0 && `${count(ai.unpricedCalls)} sin precio conocido`,
  ]
    .filter(Boolean)
    .join(" · "),
);
</script>

<QueueTabs label="Periodo" {tabs} />

<div class="stats">
	<Stat
		label="Ventas"
		value={soles(orders.revenueCents)}
		delta={orders.count > 0
			? `${counted(orders.count, "pedido", "pedidos")} · ${soles(orders.averageCents)} en promedio`
			: "Sin pedidos"}
	/>
	<Stat
		label="Vendido por el asistente"
		value={soles(orders.assistantRevenueCents)}
		delta={orders.fromAssistant > 0
			? `${counted(orders.fromAssistant, "pedido", "pedidos")} · ${assistantShare}% de las ventas`
			: "Sin pedidos"}
	/>
	<Stat
		label="Escribieron"
		value={counted(summary.contacts, "cliente", "clientes")}
		delta={`${counted(orders.buyers, "cliente compró", "clientes compraron")} por cualquier medio`}
	/>
	<Stat label="Gasto en IA" value={dollars(ai.costUsd)} delta={aiCalls} />
</div>

{#if orders.count === 0}
	<EmptyState
		title="Sin ventas en este periodo"
		description="Elige un periodo más largo para ver las ventas por día y los productos más vendidos."
	/>
{:else}
	<div class="sales" class:single={summary.days.length === 1}>
		{#if summary.days.length > 1}
			<BarChart
				title="Ventas por día"
				description={`El mejor día fue el ${formatDay(bestDay.date)}, con ${soles(bestDay.revenueCents)}.`}
				labels={summary.days.map(({ date }) => formatDay(date))}
				series={[{ name: "Ventas", values: summary.days.map(({ revenueCents }) => revenueCents / 100) }]}
				unit="S/"
				decimals={2}
			/>
		{/if}

		<RecordSection title="Productos más vendidos">
			<BarList items={products} unit="S/" decimals={2} />
		</RecordSection>
	</div>
{/if}

<style>
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: var(--space-6);
		margin-block: var(--space-6) var(--space-8);
	}

	.sales {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
	}

	@media (width >= 64rem) {
		.sales:not(.single) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
	}
</style>
