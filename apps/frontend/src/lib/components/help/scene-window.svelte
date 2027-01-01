<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import type { Snippet } from "svelte";
import NavIcon from "#lib/components/shared/nav-icon.svelte";

type Props = {
  title: string;
  description?: string;
  /** The quiet button and the one that does it. */
  cancel?: string;
  confirm?: string;
  width?: string;
  children: Snippet;
};

let {
  title,
  description,
  cancel = "Cancelar",
  confirm,
  width = "28rem",
  children,
}: Props = $props();
</script>

<!-- The kit's Dialog opens over the whole page, so a guide draws its box. -->
<div class="window" style:max-width={width}>
	<div class="head">
		<strong>{title}</strong>
		<NavIcon name="close" />
	</div>
	{#if description}<p>{description}</p>{/if}
	{@render children()}
	<div class="actions">
		<Button variant="ghost">{cancel}</Button>
		{#if confirm}<Button variant="primary">{confirm}</Button>{/if}
	</div>
</div>

<style>
	.window {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		width: 100%;
		padding: var(--space-6);
		border: 1px solid var(--modal-edge);
		border-radius: var(--radius-modal);
		background: var(--modal-bg);
		box-shadow: 0 20px 48px -16px rgb(0 0 0 / 18%);
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
	}

	strong {
		font-size: var(--text-lg);
		font-weight: var(--title-weight);
		letter-spacing: var(--title-tracking);
		line-height: var(--leading-heading);
	}

	p {
		margin: 0;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--space-2);
	}

	@media (max-width: 40rem) {
		.window {
			padding: var(--space-4);
		}
	}
</style>
