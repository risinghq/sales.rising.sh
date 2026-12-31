<script lang="ts" module>
import type { Snippet } from "svelte";
import type { IconName } from "#lib/components/ui/icon.svelte";

export type PageProps = {
  /** The page's name, in the bar and in the tab. */
  title: string;
  /** The list this record belongs to. */
  back?: { href: string; label: string };
  /** The icon the page has in the sidebar. */
  icon?: IconName;
  /** One line the reader needs before the content. Most pages need none. */
  note?: string;
  actions?: Snippet;
  /**
   * `narrow` caps the content for a single column (a form, a record), `list`
   * is one table from edge to edge, and `fill` gives the content the rest of
   * the window to scroll inside itself (a chat).
   */
  width?: "wide" | "narrow" | "list" | "fill";
  children: Snippet;
};
</script>

<script lang="ts">
import { Topbar } from "@risinghq/ui/svelte/shell";
import Icon from "#lib/components/ui/icon.svelte";
import NavIcon from "./nav-icon.svelte";
import PageTitle from "./page-title.svelte";

let {
  title,
  back,
  icon,
  note,
  actions,
  width = "wide",
  children,
}: PageProps = $props();
</script>

<PageTitle {title} />

<Topbar>
	{#if back}
		<a class="back" href={back.href}>
			<Icon name="back" />
			<span>{back.label}</span>
		</a>
	{/if}
	{#if icon}<NavIcon name={icon} />{/if}
	<h1>{title}</h1>
	{#if actions}
		<div class="actions">{@render actions()}</div>
	{/if}
</Topbar>

<div class={["content", width]}>
	{#if note}<p class="note">{note}</p>{/if}
	{@render children()}
</div>

<style>
	h1 {
		min-width: 0;
		overflow: hidden;
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.back {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--control);
		border-radius: var(--radius-sm);
		color: var(--fg-muted);
		text-decoration: none;

		&:hover {
			color: var(--fg);
		}

		&::after {
			margin-inline-start: var(--space-1);
			color: var(--fg-subtle);
			content: "/" / "";
		}
	}

	.actions {
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--space-2);
		margin-inline-start: auto;
	}

	.content {
		max-width: 80rem;

		&.narrow {
			max-width: 48rem;
		}

		&.list {
			--tabs-gap: 0;
			max-width: none;
		}

		&.fill {
			display: flex;
			flex: 1;
			flex-direction: column;
			max-width: none;
			min-height: 0;
		}
	}

	.note {
		max-width: 40rem;
		margin-block-end: var(--space-6);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.list > .note {
		margin: 0;
		padding: var(--space-3) var(--space-4) 0;
	}

	/* A list and a filled page reach the edges of the sheet. */
	:global(.ui-app > .ui-app-main:has(> .content.list)) {
		padding: 0 0 var(--space-8);

		& > :global(.ui-app-topbar) {
			margin: 0;
		}
	}

	/* A filled page also scrolls inside itself. */
	:global(.ui-app > .ui-app-main:has(> .content.fill)) {
		display: flex;
		flex-direction: column;
		padding: 0;
		overflow: hidden;

		& > :global(.ui-app-topbar) {
			flex: none;
			margin: 0;
		}
	}

	@media (max-width: 47.99rem) {
		:global(.ui-app > .ui-app-main:has(> .content.list)) {
			padding-block-end: calc(var(--tabbar-height) + env(safe-area-inset-bottom) + var(--space-8));
		}

		.back span,
		.back::after {
			display: none;
		}

		:global(.ui-app > .ui-app-main:has(> .content.fill)) {
			padding-block-end: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
		}
	}
</style>
