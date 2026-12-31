<script lang="ts">
import type { OrderMetrics } from "@vendeya/types";
import NavIcon from "#lib/components/shared/nav-icon.svelte";
import Icon, { type IconName } from "#lib/components/ui/icon.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { formatCents } from "#lib/utils/money.js";

type Props = {
  /** Conversations the assistant left and nobody has taken. */
  waiting: number;
  metrics: OrderMetrics;
  /** Products customers asked for that the business does not have. */
  missing: number;
};

type Row = {
  icon: IconName;
  label: string;
  /** What the count adds up to, shown while there is something to do. */
  detail?: string;
  count: number;
  href: string;
};

let { waiting, metrics, missing }: Props = $props();

const rows = $derived<Row[]>([
  {
    icon: "chat",
    label: "Conversaciones que esperan a una persona",
    count: waiting,
    href: "/conversations",
  },
  {
    icon: "bag",
    label: "Pedidos por confirmar",
    count: metrics.byQueue.confirm,
    href: "/orders?queue=confirm",
  },
  {
    icon: "truck",
    label: "Pedidos por despachar",
    count: metrics.byQueue.dispatch,
    href: "/orders?queue=dispatch",
  },
  {
    icon: "card",
    label: "Pedidos por cobrar",
    detail: `Te deben S/ ${formatCents(metrics.outstandingCents)}`,
    count: metrics.byQueue.collect,
    href: "/orders?queue=collect",
  },
  // Worth a line only once somebody has asked for something.
  ...(missing > 0
    ? [
        {
          icon: "box" as const,
          label: "Productos que te piden y no tienes",
          count: missing,
          href: "/catalog/faltantes",
        },
      ]
    : []),
]);
</script>

<ul>
	{#each rows as { icon, label, detail, count, href } (href)}
		<li>
			<a href={businessPath(href)} data-empty={count === 0 || undefined}>
				<NavIcon name={icon} />
				<span class="label">
					{label}
					{#if detail && count > 0}<small>{detail}</small>{/if}
				</span>
				<span class="count">{count}</span>
				<span class="go"><Icon name="arrow" /></span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: var(--space-1);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		list-style: none;
	}

	a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 2.75rem;
		padding: var(--space-1) var(--space-3);
		border-radius: var(--radius-md);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}

		&[data-empty] {
			color: var(--fg-muted);
		}
	}

	.label {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--space-2);
		min-width: 0;
	}

	small {
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}

	.count {
		min-width: 1.75rem;
		padding-inline: var(--space-2);
		border-radius: var(--radius-full);
		background: var(--accent-soft);
		color: var(--accent);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
		font-weight: var(--weight-semibold);
		text-align: center;
	}

	[data-empty] .count {
		background: none;
		color: var(--fg-subtle);
		font-weight: var(--weight-regular);
	}

	.go {
		display: grid;
		color: var(--fg-subtle);
	}
</style>
