<script lang="ts">
import type { OrderMetrics } from "@vendeya/types";
import Icon from "#lib/components/ui/icon.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatCents } from "#lib/utils/money.js";

type Props = {
  /** Conversations the assistant left and nobody has taken. */
  waiting: number;
  metrics: OrderMetrics;
  /** Products customers asked for that the business does not have. */
  missing: number;
};

let { waiting, metrics, missing }: Props = $props();

const rows = $derived([
  {
    label: "Conversaciones que esperan a una persona",
    count: waiting,
    href: "/conversations",
  },
  {
    label: "Pedidos por confirmar",
    count: metrics.byQueue.confirm,
    href: "/orders?queue=confirm",
  },
  {
    label: "Pedidos por despachar",
    count: metrics.byQueue.dispatch,
    href: "/orders?queue=dispatch",
  },
  {
    label: "Pedidos por cobrar",
    detail: `Te deben S/ ${formatCents(metrics.outstandingCents)}`,
    count: metrics.byQueue.collect,
    href: "/orders?queue=collect",
  },
  // Worth a line only once somebody has asked for something.
  ...(missing > 0
    ? [
        {
          label: "Productos que te piden y no tienes",
          count: missing,
          href: "/catalog/faltantes",
        },
      ]
    : []),
]);
</script>

<ul>
	{#each rows as { label, detail, count, href } (href)}
		<li>
			<a href={businessPath(href)} data-empty={count === 0 || undefined}>
				<span class="label">
					{label}
					{#if detail && count > 0}<small>{detail}</small>{/if}
				</span>
				<span class="count">{count}</span>
				<Icon name="arrow" />
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 3rem;
		padding: var(--space-2);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}

		&[data-empty] {
			color: var(--fg-muted);
		}
	}

	a > :global(svg) {
		color: var(--fg-subtle);
	}

	.label {
		flex: 1;
		min-width: 0;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.count {
		font-variant-numeric: tabular-nums;
		font-weight: var(--weight-medium);
	}

	[data-empty] .count {
		font-weight: var(--weight-regular);
	}
</style>
