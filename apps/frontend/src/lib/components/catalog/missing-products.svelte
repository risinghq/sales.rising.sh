<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import type { ProductRequest } from "@vendeya/types";
import { invalidateAll } from "$app/navigation";
import { businessPath } from "#lib/state/business.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import { formatPhone, formatRecent, pluralize } from "#lib/utils/formatters.js";

/** How many customers a row names before it folds the rest. */
const NAMED = 4;

let { requests }: { requests: ProductRequest[] } = $props();

let settling = $state<string | null>(null);

async function settle({ key }: ProductRequest) {
  settling = key;
  try {
    await fetchApi(`/api/catalog/requests?${new URLSearchParams({ key })}`, {
      method: "DELETE",
    });
    await invalidateAll();
    toast.success("Listo, ya no está en la lista");
  } catch {
    toast.error("No se pudo quitar de la lista. Intenta de nuevo.");
  }
  settling = null;
}
</script>

{#snippet state(available: number | null)}
	{#if available === null}
		<Badge>No lo vendes</Badge>
	{:else if available === 0}
		<Badge tone="warning">Agotado</Badge>
	{:else}
		<Badge tone="success">Ya tienes {available}</Badge>
	{/if}
{/snippet}

{#snippet chats(customers: ProductRequest["customers"])}
	{#each customers as customer (customer.channel_account_id + customer.phone_number)}
		<li>
			<a href={businessPath(`/conversations/${customer.phone_number}?channel=${customer.channel_account_id}`)}>
				<span>{customer.name || formatPhone(customer.phone_number)}</span>
				<time>{formatRecent(customer.asked_at)}</time>
			</a>
		</li>
	{/each}
{/snippet}

<ul class="items">
	{#each requests as request (request.key)}
		{@const count = request.customers.length}
		<li>
			<header>
				<h2>
					{#if request.product_id}
						<a href={businessPath(`/catalog/inventory/${request.product_id}`)}>{request.name}</a>
					{:else}
						{request.name}
					{/if}
				</h2>
				{@render state(request.available)}
				<Button
					size="sm"
					variant="ghost"
					disabled={settling === request.key}
					aria-label="Quitar {request.name} de la lista"
					onclick={() => settle(request)}
				>Quitar</Button>
			</header>

			<p>{count} {pluralize(count, "cliente lo pidió", "clientes lo pidieron")}</p>
			<ul class="chats">{@render chats(request.customers.slice(0, NAMED))}</ul>
			{#if count > NAMED}
				<details>
					<summary>Ver {count - NAMED} más</summary>
					<ul class="chats">{@render chats(request.customers.slice(NAMED))}</ul>
				</details>
			{/if}
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.items {
		border-block: 1px solid var(--border);

		& > li {
			padding-block: var(--space-4);
		}

		& > li + li {
			border-block-start: 1px solid var(--border);
		}
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	h2 {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		font-size: var(--text-base);
		font-weight: var(--weight-medium);

		&::first-letter {
			text-transform: uppercase;
		}
	}

	p,
	summary {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	summary {
		width: fit-content;
		padding-block: var(--space-2);
		cursor: pointer;
	}

	.chats {
		margin-block-start: var(--space-1);

		& a {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			gap: var(--space-3);
			padding: var(--space-2);
			margin-inline: calc(var(--space-2) * -1);
			border-radius: var(--radius-sm);
			color: var(--fg);
			text-decoration: none;

			&:hover {
				background: var(--surface-hover);
			}
		}

		& span {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		& time {
			flex: none;
			color: var(--fg-muted);
			font-size: var(--text-sm);
		}
	}
</style>
