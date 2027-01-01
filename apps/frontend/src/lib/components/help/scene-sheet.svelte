<script lang="ts">
import type { Snippet } from "svelte";
import NavIcon from "#lib/components/shared/nav-icon.svelte";

type Props = {
  title: string;
  icon: Parameters<typeof NavIcon>[1]["name"];
  /** The section a record belongs to, for a page inside a section. */
  section?: string;
  /** For content that brings its own padding, as a table does. */
  isFlush?: boolean;
  actions?: Snippet;
  children: Snippet;
};

let {
  title,
  icon,
  section,
  isFlush = false,
  actions,
  children,
}: Props = $props();
</script>

<!-- A page of the panel, as its bar and its content. -->
<div class="sheet">
	<div class="bar">
		<NavIcon name={icon} />
		{#if section}<span class="section">{section} /</span>{/if}
		<strong>{title}</strong>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
	<div class={{ content: !isFlush }}>{@render children()}</div>
</div>

<style>
	.sheet {
		overflow: hidden;
		width: 100%;
		min-width: 0;
		border-radius: var(--radius-lg);
		background: var(--surface);
		box-shadow: 0 0 0 1px var(--border), 0 20px 48px -16px rgb(0 0 0 / 18%);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 3.25rem;
		padding: var(--space-2) var(--space-4);
		border-block-end: 1px solid var(--border);
		font-size: var(--text-sm);
	}

	.section {
		color: var(--fg-muted);
	}

	strong {
		font-weight: 500;
	}

	.actions {
		display: flex;
		gap: var(--space-2);
		margin-inline-start: auto;
	}

	.content {
		padding: var(--space-4);
	}

	@media (max-width: 24rem) {
		.section {
			display: none;
		}
	}
</style>
