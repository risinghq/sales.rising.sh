<script lang="ts" module>
import type { OrderStatus } from "@vendeya/types";

/** How much of the way to the customer is done, drawn as a circle that fills. */
const progress: Partial<Record<OrderStatus, number>> = {
  pending: 0,
  confirmed: 0.25,
  packed: 0.5,
  shipped: 0.75,
};
</script>

<script lang="ts">
import { Badge } from "@risinghq/ui/svelte/elements";
import { orderStatusLabel, orderStatusTone } from "#lib/utils/order-status.js";

let { status }: { status: OrderStatus } = $props();

const done = $derived(progress[status]);
</script>

<Badge tone={orderStatusTone(status)}>
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		{#if done !== undefined}
			<circle cx="8" cy="8" r="6.5" stroke-dasharray={done === 0 ? "2.4 2.7" : undefined} />
			<!-- A stroke as wide as its radius draws a slice of pie. -->
			<circle cx="8" cy="8" r="2" stroke-width="4" stroke-linecap="butt" pathLength="1" stroke-dasharray="{done} 1" transform="rotate(-90 8 8)" />
		{:else}
			<circle cx="8" cy="8" r="7.5" fill="currentColor" stroke="none" />
			<path class="mark" d={status === "delivered" ? "m5 8.2 2.1 2.1L11 6" : "m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4"} />
		{/if}
	</svg>
	{orderStatusLabel(status)}
</Badge>

<style>
	.mark {
		stroke: var(--surface);
	}
</style>
