<script lang="ts">
import type { StockRow } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import MovementDialog from "#lib/components/inventory/movement-dialog.svelte";
import MovementLog from "#lib/components/inventory/movement-log.svelte";
import StockLocations from "#lib/components/inventory/stock-locations.svelte";
import StockTable from "#lib/components/inventory/stock-table.svelte";
import Page from "#lib/components/shared/page.svelte";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import ViewPanel from "#lib/components/shared/view-panel.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const VIEWS = [
  { id: "stock", label: "Stock" },
  { id: "movimientos", label: "Movimientos" },
  { id: "ubicaciones", label: "Ubicaciones" },
] as const;

/** A view the address does not name falls back to the first. */
const view = $derived(
  VIEWS.find(({ id }) => id === page.url.searchParams.get("vista"))?.id ??
    "stock",
);
const tabs = $derived(
  VIEWS.map(({ id, label }) => ({
    label,
    href: businessPath(`/inventario?vista=${id}`),
    isCurrent: id === view,
  })),
);

// A product page links here with `?variant=` to change that variant's stock.
const linkedVariant = page.url.searchParams.get("variant");

let isMoving = $state(auth.canEditCatalog && linkedVariant !== null);
let movedVariant = $state(linkedVariant);
let isChangingLocation = $state(false);

const start = $derived({
  variantId: movedVariant,
  locationId: data.locationId,
});

function openMovement(row?: StockRow) {
  movedVariant = row?.variant_id ?? null;
  isMoving = true;
}

async function showLocation(locationId: string | null) {
  const query = locationId ? `?location=${locationId}` : "";

  isChangingLocation = true;
  await goto(businessPath(`/inventario${query}`), {
    replace: true,
    reset: false,
  });
  isChangingLocation = false;
}
</script>

<Page icon="warehouse" title="Inventario" width="list">
	{#snippet actions()}
		{#if auth.canEditCatalog && data.rows.length > 0}
			<Button size="sm" variant="primary" onclick={() => openMovement()}>Registrar movimiento</Button>
		{/if}
	{/snippet}

	{#if view === "movimientos"}
		<MovementLog {views} movements={data.movements} rows={data.rows} locations={data.locations} />
	{:else if view === "ubicaciones"}
		<ViewPanel {views} width="narrow">
			<StockLocations locations={data.locations} canAdd={auth.canEditCatalog} />
		</ViewPanel>
	{:else}
		<StockTable
			{views}
			rows={data.rows}
			locations={data.locations}
			locationId={data.locationId}
			isPending={isChangingLocation}
			onlocation={showLocation}
			onopen={auth.canEditCatalog ? openMovement : undefined}
		/>
	{/if}
</Page>

{#snippet views()}<QueueTabs label="Inventario" {tabs} />{/snippet}

<MovementDialog bind:open={isMoving} rows={data.rows} locations={data.locations} {start} />
