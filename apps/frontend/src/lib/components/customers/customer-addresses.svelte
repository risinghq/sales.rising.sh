<script lang="ts">
import type { CustomerAddress } from "@vendeya/types";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { fetchApi } from "#lib/utils/api.js";
import AddressDialog from "./address-dialog.svelte";

type Props = {
  customerId: string;
  addresses: CustomerAddress[];
  canEdit: boolean;
};

let { customerId, addresses, canEdit }: Props = $props();

async function remove(address: CustomerAddress) {
  try {
    await fetchApi(`/api/customers/${customerId}/addresses/${address.id}`, {
      method: "DELETE",
    });
  } catch {
    toast.error("No se pudo eliminar la dirección");
    return false;
  }

  toast.success("Dirección eliminada");
  await invalidateAll();
  return true;
}

function details({ district, city, reference }: CustomerAddress) {
  const place = [district, city].filter(Boolean).join(", ");
  return [place, reference && `Ref. ${reference}`].filter(Boolean).join(" · ");
}
</script>

<RecordSection title="Direcciones">
	{#if addresses.length > 0}
		<ul>
			{#each addresses as address (address.id)}
				<li>
					<div>
						{address.line}
						{#if details(address)}<small>{details(address)}</small>{/if}
					</div>
					{#if canEdit}
						<ConfirmDialog
							action="Eliminar"
							title="¿Eliminar la dirección?"
							description="{address.line}. Los envíos ya hechos la conservan."
							onconfirm={() => remove(address)}
						/>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p>Sin direcciones guardadas.</p>
	{/if}
	{#if canEdit}
		<AddressDialog {customerId} />
	{/if}
</RecordSection>

<style>
	ul {
		margin: 0 0 var(--space-3);
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding-block: var(--space-2);

		& + li {
			border-block-start: 1px solid var(--border);
		}

		& > div {
			min-width: 0;
			overflow-wrap: anywhere;
		}
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	p {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}
</style>
