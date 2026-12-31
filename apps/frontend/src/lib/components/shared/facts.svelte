<script lang="ts" module>
export type Fact = {
  label: string;
  /** A fact without a value is left out. */
  value: string | null | undefined;
  href?: string;
};
</script>

<script lang="ts">
let { facts }: { facts: Fact[] } = $props();

const known = $derived(facts.filter((fact) => fact.value));
</script>

<dl>
	{#each known as { label, value, href } (label)}
		<div>
			<dt>{label}</dt>
			<dd>{#if href}<a {href}>{value}</a>{:else}{value}{/if}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		gap: var(--space-2);
		margin: 0;
	}

	div {
		display: grid;
		grid-template-columns: 6.5rem minmax(0, 1fr);
		gap: var(--space-3);
	}

	dt {
		color: var(--fg-muted);
	}

	dd {
		margin: 0;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}

	a {
		color: var(--fg);
		text-decoration-color: var(--border-strong);
		text-underline-offset: 0.2em;
	}
</style>
