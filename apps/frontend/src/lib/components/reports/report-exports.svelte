<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { DateRangeField } from "@risinghq/ui/svelte/date-field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { apiFetch } from "#lib/utils/api.js";
import { orderStatusLabels } from "#lib/utils/order-status.js";
import { lastDays, PERIODS } from "./period.js";

type Dates = [start: string, end: string];

/** The period the page shows, which both files start from. */
let { days }: { days: number } = $props();

const EVERY_STATUS = "all";
const statuses = [
  { value: EVERY_STATUS, label: "Todos los estados" },
  ...Object.entries(orderStatusLabels).map(([value, label]) => ({
    value,
    label,
  })),
];

const presets = PERIODS.map((period) => ({
  label: period.label,
  value: lastDays(period.days),
}));

// Each holds the seller's own dates until the page changes its period.
let activityDates = $derived<Dates | null>(lastDays(days));
let orderDates = $derived<Dates | null>(lastDays(days));

let status = $state(EVERY_STATUS);
let hasNoDates = $state(false);

async function downloadActivity() {
  hasNoDates = !activityDates;
  if (!activityDates) return;

  const [startDate, endDate] = activityDates;

  await download(
    `/api/reports/activity?${new URLSearchParams({ startDate, endDate })}`,
    `actividad-${startDate}-a-${endDate}.xlsx`,
  );
}

async function downloadOrders() {
  const query = new URLSearchParams();
  if (orderDates) {
    query.set("startDate", orderDates[0]);
    query.set("endDate", orderDates[1]);
  }
  if (status !== EVERY_STATUS) query.set("status", status);

  await download(
    `/api/reports/orders?${query}`,
    `pedidos-${orderDates ? orderDates.join("-a-") : "todos"}.xlsx`,
  );
}

/** Saves the workbook the API answers with under `filename`. */
async function download(path: string, filename: string) {
  try {
    const response = await apiFetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  } catch {
    toast.error("No se pudo generar el archivo. Inténtalo de nuevo.");
  }
}
</script>

<div class="exports">
	<section>
		<h3>Actividad</h3>
		<p>Cada cliente que escribió en esas fechas, con sus mensajes y quién lo atiende.</p>

		<DateRangeField
			label="Fechas"
			bind:value={activityDates}
			error={hasNoDates && !activityDates ? "Elige las fechas" : undefined}
			{presets}
		/>
		<Button onclick={downloadActivity}>Descargar actividad</Button>
	</section>

	<section>
		<h3>Pedidos</h3>
		<p>Cada pedido con su cliente, total, pago y estado. Sin fechas, incluye todos.</p>

		<DateRangeField label="Fechas" bind:value={orderDates} {presets} />
		<Select
			label="Estado"
			options={statuses}
			value={status}
			onValueChange={(value) => (status = value ?? EVERY_STATUS)}
		/>
		<Button onclick={downloadOrders}>Descargar pedidos</Button>
	</section>
</div>

<style>
	.exports {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: var(--space-8);
	}

	section {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--space-4);

		& > :global(.ui-field) {
			width: 100%;
			max-width: 24rem;
		}
	}

	h3 {
		font-size: var(--text-sm);
		font-weight: var(--weight-medium);
	}

	p {
		max-width: 26rem;
		margin-block-start: calc(-1 * var(--space-3));
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
