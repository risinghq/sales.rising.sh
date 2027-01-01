<script lang="ts">
import type { DemoOrder } from "@vendeya/types";
import { BUYER, BUYER_ORDER, orderAlert } from "#lib/marketing/sample-shop.js";
import OrderNotice from "./order-notice.svelte";
import OrderReceipt from "./order-receipt.svelte";

let { order }: { order: DemoOrder | null } = $props();
</script>

<!-- The shop's side of a sale made in the chat beside it. -->
<div class="alert" aria-live="polite">
	{#if order}
		<div class="landing">
			<OrderNotice text={orderAlert(BUYER, BUYER_ORDER, order.total_cents)}>
				<OrderReceipt {order} />
			</OrderNotice>
		</div>
	{/if}
</div>

<style>
	.alert:empty {
		display: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		.landing {
			animation: land 520ms cubic-bezier(0.2, 0.9, 0.25, 1.1) backwards;
		}
	}

	@keyframes land {
		from {
			opacity: 0;
			transform: translateY(-1.5rem) scale(0.94);
		}
	}
</style>
