<script lang="ts">
import type { Product } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import SearchPick from "#lib/components/shared/search-pick.svelte";
import { searchable } from "#lib/utils/search-text.js";

type Props = {
  products: Product[];
  /** The ids of the products chosen. */
  chosen: string[];
  problem?: string;
};

let { products, chosen = $bindable(), problem }: Props = $props();

const SHOWN = 5;

let query = $state("");

const picked = $derived(products.filter(({ id }) => chosen.includes(id)));
const matches = $derived.by(() => {
  const wanted = searchable(query.trim());
  if (!wanted) return [];

  return products.filter(
    ({ id, name, brand }) =>
      !chosen.includes(id) &&
      searchable(`${name} ${brand ?? ""}`).includes(wanted),
  );
});

const message = $derived.by(() => {
  if (!query.trim()) return undefined;
  if (matches.length === 0) return "Ningún otro producto coincide.";
  if (matches.length > SHOWN)
    return `Hay ${matches.length} que coinciden. Escribe más para encontrarlo.`;
  return undefined;
});

function add({ id }: Product) {
  chosen = [...chosen, id];
  query = "";
}
</script>

<div>
	<SearchPick
		label="Agregar producto"
		placeholder="Nombre o marca"
		bind:query
		results={matches.slice(0, SHOWN)}
		keyOf={({ id }) => id}
		onpick={add}
		{message}
	>
		{#snippet row({ name })}{name}{/snippet}
	</SearchPick>

	{#if picked.length > 0}
		<ul>
			{#each picked as { id, name } (id)}
				<li>
					<span>{name}</span>
					<Button
						size="sm"
						variant="ghost"
						aria-label="Quitar {name}"
						onclick={() => { chosen = chosen.filter((other) => other !== id); }}
					>Quitar</Button>
				</li>
			{/each}
		</ul>
	{/if}

	{#if problem}<p role="alert">{problem}</p>{/if}
</div>

<style>
	ul {
		margin: var(--space-3) 0 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding-block: var(--space-1);

		& + li {
			border-block-start: 1px solid var(--border);
		}
	}

	span {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	p {
		margin-block-start: var(--space-2);
		color: var(--danger);
		font-size: var(--text-sm);
	}
</style>
