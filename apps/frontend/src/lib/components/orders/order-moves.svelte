<script lang="ts">
import type { OrderStatus } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { transitionLabel } from "#lib/utils/order-status.js";

type Props = {
  status: OrderStatus;
  /** The statuses it can move to, the usual one last. */
  moves: OrderStatus[];
  onmove: (to: OrderStatus) => Promise<unknown>;
};

let { status, moves, onmove }: Props = $props();
</script>

<div class="moves">
	{#each moves as to, index (to)}
		<Button variant={index === moves.length - 1 ? "primary" : "secondary"} onclick={() => onmove(to)}>
			{transitionLabel(status, to)}
		</Button>
	{/each}
</div>

<style>
	.moves {
		display: flex;
		gap: var(--space-2);
	}

	/* On a phone the next step stays under the thumb, above the tab bar. */
	@media (max-width: 47.99rem) {
		:global(:root):has(.moves) {
			--moves-height: calc(var(--control) + 2 * var(--space-3) + 1px);
			--toast-lift: calc(var(--tabbar-height) + env(safe-area-inset-bottom) + var(--moves-height));
		}

		.moves {
			position: fixed;
			inset-inline: 0;
			inset-block-end: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
			z-index: 1;
			padding: var(--space-3) var(--page-margin);
			border-block-start: 1px solid var(--border);
			background: var(--shell-main-bg, var(--surface));

			& > :global(*) {
				flex: 1;
			}
		}
	}
</style>
