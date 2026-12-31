<script lang="ts" module>
import type { Snippet } from "svelte";

export type PageProps = {
  /** The page's name, in the bar and in the tab. */
  title: string;
  /** The list this record belongs to. */
  back?: { href: string; label: string };
  /** One line the reader needs before the content. Most pages need none. */
  note?: string;
  actions?: Snippet;
  /**
   * `narrow` caps the content for a single column (a form, a record), and
   * `fill` gives it the rest of the window with no padding (a chat).
   */
  width?: "wide" | "narrow" | "fill";
  children: Snippet;
};
</script>

<script lang="ts">
import { Topbar } from "@risinghq/ui/svelte/shell";
import Icon from "#lib/components/ui/icon.svelte";
import PageTitle from "./page-title.svelte";

let {
  title,
  back,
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
			<Icon name="arrow" class="size-4 rotate-180" />
			<span>{back.label}</span>
		</a>
	{/if}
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
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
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

	/* A filled page reaches the sheet's edges and scrolls inside itself. */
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
		.back span,
		.back::after {
			display: none;
		}

		:global(.ui-app > .ui-app-main:has(> .content.fill)) {
			padding-block-end: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
		}
	}
</style>
