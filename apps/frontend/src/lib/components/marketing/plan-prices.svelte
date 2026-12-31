<script lang="ts">
import { PLANS } from "#lib/marketing/plans.js";
</script>

<!-- The three prices at a glance. The prices page compares what each holds. -->
<dl>
	{#each PLANS as plan (plan.name)}
		<div>
			<dt>{plan.name}</dt>
			<dd class="price">{plan.price}</dd>
			<dd>{plan.description}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		margin: 0;
		border-block: 2px solid var(--fg);
	}

	div {
		padding-block: var(--space-6);
		padding-inline-end: var(--space-6);
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: 0;
		color: var(--fg-muted);
	}

	.price {
		margin-block: var(--space-2);
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(3.5rem, 7vw, 5.5rem);
		font-weight: 800;
		line-height: 0.95;
	}
</style>
