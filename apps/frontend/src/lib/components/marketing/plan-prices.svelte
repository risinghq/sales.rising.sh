<script lang="ts">
import { PLANS } from "#lib/marketing/plans.js";
</script>

<!-- The three prices at a glance. The prices page compares what each holds. -->
<dl>
	{#each PLANS as plan (plan.name)}
		<div>
			<dt>{plan.name}</dt>
			<dd class="price">{plan.price} <small>al mes</small></dd>
			<dd>{plan.description}</dd>
			<dd class="replies">{plan.features.find((feature) => feature.includes("respuestas"))}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		gap: 1px;
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--border);
	}

	div {
		padding: var(--space-6);
		background: var(--surface-raised);
	}

	dt {
		font-weight: 500;
	}

	dd {
		margin: 0;
		color: var(--fg-muted);
	}

	.price {
		margin-block: var(--space-6) var(--space-4);
		color: var(--fg);
		font-size: clamp(2.5rem, 4vw, 3.25rem);
		font-variant-numeric: tabular-nums;
		font-weight: 500;
		letter-spacing: -0.045em;
		line-height: 1;
	}

	small {
		color: var(--fg-muted);
		font-size: var(--text-base);
		font-weight: 400;
		letter-spacing: 0;
	}

	.replies {
		margin-block-start: var(--space-4);
		padding-block-start: var(--space-4);
		border-block-start: 1px solid var(--border);
		color: var(--fg);
	}

	@media (min-width: 52rem) {
		dl {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
