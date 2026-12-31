<script lang="ts">
import { fillTemplate, type ParamBinding, sampleValues } from "@vendeya/types";

type Props = { body: string; params: ParamBinding[] };

let { body, params }: Props = $props();
</script>

<!-- A message as the customer sees it, with sample data in its fields. -->
<figure>
	<figcaption>Así se ve</figcaption>
	<p>{fillTemplate(body, sampleValues(params))}</p>
</figure>

<style>
	figure {
		display: grid;
		gap: var(--space-2);
		justify-items: start;
		margin: 0;
	}

	figcaption {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	p {
		max-width: 100%;
		padding: var(--space-3);
		border-radius: var(--radius-card);
		background: var(--surface-sunken);
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}
</style>
