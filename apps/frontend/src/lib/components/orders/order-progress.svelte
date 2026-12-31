<script lang="ts">
import type { OrderStatus } from "@vendeya/types";
import Icon from "#lib/components/ui/icon.svelte";
import { orderStatusLabel } from "#lib/utils/order-status.js";

type Props = {
  status: Exclude<OrderStatus, "cancelled">;
  /** An order picked up in the shop is never sent. */
  isPickup: boolean;
};

let { status, isPickup }: Props = $props();

const stages = $derived<OrderStatus[]>(
  isPickup && status !== "shipped"
    ? ["pending", "confirmed", "packed", "delivered"]
    : ["pending", "confirmed", "packed", "shipped", "delivered"],
);
const reached = $derived(stages.indexOf(status));
</script>

<ol aria-label="Avance del pedido">
	{#each stages as stage, index (stage)}
		<li
			data-reached={index <= reached || undefined}
			aria-current={index === reached ? "step" : undefined}
		>
			<span class="mark">
				{#if index < reached || status === "delivered"}<Icon name="check" />{/if}
			</span>
			<span class="name">{orderStatusLabel(stage)}</span>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	/* The line from this stage to the one before it. */
	li + li::before {
		position: absolute;
		inset-block-start: 0.5rem;
		inset-inline: calc(-100% + 1.5rem) calc(100% + 0.25rem);
		height: 1px;
		background: var(--border-strong);
		content: "";
	}

	li[data-reached] + li[data-reached]::before {
		background: var(--accent-fill);
	}

	.mark {
		display: grid;
		width: 1.125rem;
		height: 1.125rem;
		place-items: center;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
	}

	.mark > :global(svg) {
		width: 0.75rem;
		height: 0.75rem;
	}

	[data-reached] .mark {
		border-color: var(--accent-fill);
		background: var(--accent-fill);
		color: var(--on-accent);
	}

	[data-reached] .name {
		color: var(--fg);
	}

	[aria-current] .name {
		font-weight: var(--weight-medium);
	}

	/* A phone has no room for five names: it says only the current one. */
	@media (max-width: 29.99rem) {
		li:not([aria-current]) .name {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		.name {
			white-space: nowrap;
		}

		li:last-child {
			flex: none;
		}

		li:last-child[aria-current] .name {
			align-self: flex-end;
		}
	}
</style>
