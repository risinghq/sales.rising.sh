<script lang="ts">
import type { Customer, CustomerPage, CustomerSummary } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import SearchPick from "#lib/components/shared/search-pick.svelte";
import { fetchApi } from "#lib/utils/api.js";
import type { CustomerForm } from "#lib/utils/customer-form.js";
import { formatPhone } from "#lib/utils/formatters.js";
import CustomerDialog from "./customer-dialog.svelte";

type Props = {
  customer: Customer | null;
  onselect: (customer: Customer | null) => void;
};

let { customer, onselect }: Props = $props();

/** Waits for a pause in typing so each keystroke does not query. */
const SEARCH_DELAY_MS = 250;
const SHOWN = 8;

let query = $state("");
let results = $state<CustomerSummary[]>([]);
let message = $state<string | undefined>();
let isCreating = $state(false);

$effect(() => {
  const search = query.trim();
  if (!search) {
    results = [];
    message = undefined;
    return;
  }

  let isLatest = true;
  const timer = setTimeout(async () => {
    const params = new URLSearchParams({ search, limit: String(SHOWN) });
    try {
      const page = await fetchApi<CustomerPage>(`/api/customers?${params}`);
      if (!isLatest) return;

      results = page.customers;
      message = messageFor(page);
    } catch {
      if (!isLatest) return;

      results = [];
      message = "No se pudo buscar. Cambia el texto para intentarlo otra vez.";
    }
  }, SEARCH_DELAY_MS);

  return () => {
    isLatest = false;
    clearTimeout(timer);
  };
});

function messageFor({ customers, total }: CustomerPage) {
  if (total === 0) return "Ningún cliente coincide.";
  if (total > customers.length)
    return `Hay ${total} que coinciden. Escribe más para encontrarlo.`;
  return undefined;
}

/** What was searched starts the form: digits are a phone, else a name. */
const typed = $derived.by<Partial<CustomerForm>>(() => {
  const text = query.trim();
  return /\d/.test(text) ? { phone: text } : { name: text };
});

function choose(next: Customer | null) {
  query = "";
  onselect(next);
}
</script>

{#if customer}
	<div class="chosen">
		<div>
			{customer.name}
			{#if customer.phone}<small>{formatPhone(customer.phone)}</small>{/if}
		</div>
		<Button size="sm" onclick={() => choose(null)}>Cambiar</Button>
	</div>
{:else}
	<SearchPick
		label="Buscar cliente"
		placeholder="Nombre o teléfono"
		bind:query
		{results}
		keyOf={(found) => found.id}
		onpick={choose}
		{message}
	>
		{#snippet row(found)}
			<span>{found.name}</span>
			<small>{found.phone ? formatPhone(found.phone) : ""}</small>
		{/snippet}
	</SearchPick>
	<div class="new">
		<Button size="sm" onclick={() => { isCreating = true; }}>Cliente nuevo</Button>
	</div>
{/if}

<CustomerDialog bind:open={isCreating} start={typed} onsaved={choose} />

<style>
	.chosen {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);

		& > div {
			min-width: 0;
			overflow-wrap: anywhere;
		}

		small {
			display: block;
		}
	}

	.new {
		margin-block-start: var(--space-3);
	}

	small {
		flex: none;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}
</style>
