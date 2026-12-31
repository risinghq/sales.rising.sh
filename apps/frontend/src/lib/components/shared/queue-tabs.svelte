<script lang="ts" module>
export type QueueTab = {
  label: string;
  href: string;
  isCurrent: boolean;
  /** How many wait here. Left out when it is not known. */
  count?: number;
};
</script>

<script lang="ts">
type Props = {
  /** Names the row for a screen reader. */
  label: string;
  tabs: QueueTab[];
};

let { label, tabs }: Props = $props();

/** The row is wider than a phone, so the open tab may start hidden. */
function bringIntoView(tab: HTMLElement) {
  tab.scrollIntoView({ block: "nearest", inline: "center" });
}
</script>

<nav aria-label={label}>
	{#each tabs as tab (tab.href)}
		<a
			href={tab.href}
			aria-current={tab.isCurrent ? "page" : undefined}
			{@attach tab.isCurrent && bringIntoView}
		>
			{tab.label}
			{#if tab.count !== undefined}<span class="count">{tab.count}</span>{/if}
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		gap: var(--space-1);
		margin-block-end: var(--tabs-gap, var(--space-4));
		overflow-x: auto;
		scrollbar-width: none;
	}

	a {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--control-sm);
		padding-inline: var(--space-2);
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
