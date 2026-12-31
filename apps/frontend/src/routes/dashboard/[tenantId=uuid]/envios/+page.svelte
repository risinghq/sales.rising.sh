<script lang="ts">
import type { ShipmentSummary } from "@vendeya/types";
import { page } from "$app/state";
import Page from "#lib/components/shared/page.svelte";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import ShipmentTable from "#lib/components/shipments/shipment-table.svelte";
import {
  SHIPMENT_STAGES,
  type ShipmentStage,
} from "#lib/components/shipments/stages.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

/** A stage the address does not name falls back to the first. */
const stage = $derived(
  SHIPMENT_STAGES.find(({ id }) => id === page.url.searchParams.get("etapa")) ??
    SHIPMENT_STAGES[0],
);

const shipments = $derived([...data.open, ...data.delivered]);

const tabs = $derived(
  SHIPMENT_STAGES.map((each) => ({
    label: each.label,
    href: businessPath(`/envios?etapa=${each.id}`),
    isCurrent: each === stage,
    // Only the latest deliveries load, so their number would mislead.
    count: each.id === "entregados" ? undefined : inStage(each).length,
  })),
);

function inStage({ statuses }: ShipmentStage): ShipmentSummary[] {
  return shipments.filter(({ order_status }) =>
    statuses.some((status) => status === order_status),
  );
}
</script>

<Page
	icon="truck"
	width="list"
	title="Envíos"
	note={data.isCut ? `Hay más envíos pendientes. Se muestran los ${data.open.length} más antiguos.` : undefined}
>
	<!-- Each stage starts with its own search and page. -->
	{#key stage.id}
		<ShipmentTable rows={inStage(stage)} {stage} {views} />
	{/key}
</Page>

{#snippet views()}<QueueTabs label="Etapas del envío" {tabs} />{/snippet}
