<script lang="ts">
import type { OrderMetrics } from "@vendeya/types";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatCents } from "#lib/utils/money.js";

let { metrics }: { metrics: OrderMetrics } = $props();

const figures = $derived([
  {
    label: "Entregado en 30 días",
    cents: metrics.deliveredCentsLast30Days,
    href: "/orders",
  },
  {
    label: "Por cobrar",
    cents: metrics.outstandingCents,
    href: "/orders?queue=collect",
  },
]);
</script>

<ul>
	{#each figures as { label, cents, href } (label)}
		<li>
			<a href={businessPath(href)}>
				<span>{label}</span>
				<strong>S/ {formatCents(cents)}</strong>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr));
		margin: 0;
		padding: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		list-style: none;
	}

	/* The outline hides under the box's edge, so only the lines between show. */
	li {
		box-shadow: 0 0 0 1px var(--border);
	}

	a {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-3) var(--space-4);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}
	}

	span {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	strong {
		font-size: var(--text-lg);
		font-variant-numeric: tabular-nums;
		font-weight: var(--weight-semibold);
	}
</style>
