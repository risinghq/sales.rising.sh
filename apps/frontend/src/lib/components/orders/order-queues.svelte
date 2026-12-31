<script lang="ts">
import type { OrderQueue } from "@vendeya/types";
import { businessPath } from "#lib/state/business.svelte.js";

type Props = {
  current: OrderQueue | null;
  /** How many orders wait in each queue, or null when that did not load. */
  counts: Record<OrderQueue, number> | null;
};

let { current, counts }: Props = $props();

const queues: { queue: OrderQueue | null; label: string }[] = [
  { queue: null, label: "Todos" },
  { queue: "confirm", label: "Por confirmar" },
  { queue: "dispatch", label: "Por despachar" },
  { queue: "collect", label: "Por cobrar" },
];

/** The row of queues is wider than a phone, so the open one may start hidden. */
function bringIntoView(tab: HTMLElement) {
  tab.scrollIntoView({ block: "nearest", inline: "center" });
}
</script>

<nav aria-label="Pedidos por hacer">
	{#each queues as { queue, label } (label)}
		<a
			href={businessPath(queue ? `/orders?queue=${queue}` : "/orders")}
			aria-current={queue === current ? "page" : undefined}
			{@attach queue === current && bringIntoView}
		>
			{label}
			{#if queue && counts}<span class="count">{counts[queue]}</span>{/if}
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		gap: var(--space-1);
		margin-block-end: var(--space-4);
		overflow-x: auto;
		scrollbar-width: none;
	}

	a {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--control);
		padding-inline: var(--space-3);
		border-radius: var(--radius-md);
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-decoration: none;

		&:hover {
			color: var(--fg);
		}

		&[aria-current] {
			background: var(--surface-active);
			color: var(--fg);
			font-weight: var(--weight-medium);
		}
	}

	.count {
		color: var(--fg-subtle);
		font-variant-numeric: tabular-nums;
		font-weight: var(--weight-regular);
	}
</style>
