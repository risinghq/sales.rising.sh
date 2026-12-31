<script lang="ts">
import { GUIDE_GROUPS, guidePath } from "#lib/help/guides.js";

let { current }: { current: string } = $props();
</script>

<nav aria-label="Guías">
	{#each GUIDE_GROUPS as { title, guides } (title)}
		<p>{title}</p>
		<ul>
			{#each guides as guide (guide.slug)}
				<li>
					<a href={guidePath(guide)} aria-current={guide.slug === current ? "page" : undefined}>{guide.title}</a>
				</li>
			{/each}
		</ul>
	{/each}
</nav>

<style>
	nav {
		position: sticky;
		inset-block-start: var(--space-24);
		align-self: start;
		font-size: var(--text-sm);
	}

	p {
		margin-block: var(--space-6) var(--space-1);
		padding-inline: var(--space-3);
		font-weight: 600;
	}

	p:first-child {
		margin-block-start: 0;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: block;
		padding: var(--space-1) var(--space-3);
		border-radius: var(--radius-md);
		color: var(--fg-muted);
		line-height: 1.5;
		text-decoration: none;
	}

	a:hover {
		color: var(--fg);
	}

	[aria-current] {
		background: light-dark(#f1e9dc, #2a211a);
		color: var(--fg);
	}

	/* A phone goes back to the list of guides instead. */
	@media (max-width: 60rem) {
		nav {
			display: none;
		}
	}
</style>
