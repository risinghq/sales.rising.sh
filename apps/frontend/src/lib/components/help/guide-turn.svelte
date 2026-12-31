<script lang="ts">
import { type Guide, guidePath } from "#lib/help/guides.js";

let { previous, next }: { previous?: Guide; next?: Guide } = $props();
</script>

<nav aria-label="Otras guías">
	{#if previous}
		<a href={guidePath(previous)} rel="prev"><span>Anterior</span>{previous.title}</a>
	{/if}
	{#if next}
		<a class="next" href={guidePath(next)} rel="next"><span>Siguiente</span>{next.title}</a>
	{/if}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
		padding-block-start: var(--space-6);
		border-block-start: 2px solid var(--fg);
	}

	a {
		color: var(--fg);
		font-weight: 600;
		text-decoration: none;
	}

	a:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	span {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-weight: 400;
	}

	.next {
		margin-inline-start: auto;
		text-align: end;
	}
</style>
