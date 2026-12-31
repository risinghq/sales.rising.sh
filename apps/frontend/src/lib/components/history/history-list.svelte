<script lang="ts">
import type { HistoryEntry } from "@vendeya/types";
import { Badge } from "@risinghq/ui/svelte/elements";
import { formatClock } from "#lib/utils/formatters.js";
import { byDay, phrase, type HistoryPlace } from "#lib/utils/history.js";

type Props = { entries: HistoryEntry[]; place: HistoryPlace; now?: number };

let { entries, place, now = Date.now() }: Props = $props();

const days = $derived(byDay(entries, now));
</script>

{#each days as day (day.key)}
	<section>
		<h2>{day.title}</h2>
		<ol>
			{#each day.entries as entry (entry.id)}
				{const said = $derived(phrase(entry, place))}
				<li>
					<time datetime={new Date(entry.at).toISOString()}>{formatClock(entry.at)}</time>
					<div>
						<p>
							<strong>{said.actor}</strong>
							{said.verb}
							{#if said.subject?.href}
								<a href={said.subject.href}>{said.subject.label}</a>
							{:else if said.subject}
								<span class="subject">{said.subject.label}</span>
							{/if}
							{said.tail}
							{#if said.unconfirmed}
								<Badge tone="warning">Entrega sin confirmar</Badge>
							{/if}
						</p>
						{#if said.quote}<p class="quote">«{said.quote}»</p>{/if}
					</div>
				</li>
			{/each}
		</ol>
	</section>
{/each}

<style>
	section + section {
		margin-block-start: var(--space-6);
	}

	h2 {
		padding-block-end: var(--space-2);
		border-block-end: 1px solid var(--border);
		font-size: var(--text-sm);
		font-weight: var(--weight-medium);
	}

	li {
		display: grid;
		grid-template-columns: 5rem minmax(0, 1fr);
		gap: var(--space-3);
		padding-block: var(--space-2);
		font-size: var(--text-base);
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	time {
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
		line-height: inherit;
		white-space: nowrap;
	}

	p {
		color: var(--fg-muted);
		overflow-wrap: anywhere;
		text-wrap: pretty;
	}

	strong {
		color: var(--fg);
		font-weight: var(--weight-medium);
	}

	a,
	.subject {
		color: var(--fg);
	}

	a {
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 0.2em;
	}

	a:hover {
		text-decoration-color: currentColor;
	}

	.quote {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		margin-block-start: var(--space-1);
		font-size: var(--text-sm);
	}
</style>
