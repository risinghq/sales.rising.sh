<script lang="ts" generics="Item">
import { TextField } from "@risinghq/ui/svelte/field";
import type { Snippet } from "svelte";

type Props = {
  label: string;
  placeholder: string;
  query: string;
  results: Item[];
  keyOf: (item: Item) => string;
  onpick: (item: Item) => void;
  /** What stands in place of the results, such as that nothing matches. */
  message?: string;
  row: Snippet<[Item]>;
};

let {
  label,
  placeholder,
  query = $bindable(),
  results,
  keyOf,
  onpick,
  message,
  row,
}: Props = $props();

/** Enter takes the first result, so a known name needs no pointer. */
function pickFirst(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.isComposing) return;

  event.preventDefault();
  const [first] = results;
  if (first !== undefined) onpick(first);
}
</script>

<div class="search">
	<TextField {label} {placeholder} type="search" bind:value={query} autocomplete="off" onkeydown={pickFirst} />
	{#if results.length > 0}
		<ul>
			{#each results as item (keyOf(item))}
				<li><button type="button" onclick={() => onpick(item)}>{@render row(item)}</button></li>
			{/each}
		</ul>
	{/if}
	<p role="status">{message ?? ""}</p>
</div>

<style>
	ul {
		margin: var(--space-2) 0 0;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		overflow: clip;
		list-style: none;
	}

	li + li {
		border-block-start: 1px solid var(--border);
	}

	button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		width: 100%;
		min-height: var(--control-lg);
		padding: var(--space-2) var(--space-3);
		text-align: start;

		&:hover {
			background: var(--surface-hover);
		}

		&:focus-visible {
			outline-offset: -2px;
		}
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);

		&:not(:empty) {
			margin-block-start: var(--space-2);
		}
	}
</style>
