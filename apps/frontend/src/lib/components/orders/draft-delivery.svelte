<script lang="ts">
import type { CustomerAddress, DeliveryZone } from "@vendeya/types";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { TextField } from "@risinghq/ui/svelte/field";
import { Columns } from "@risinghq/ui/svelte/layout";
import { Select } from "@risinghq/ui/svelte/select";
import { formatCents } from "#lib/utils/money.js";
import type { OrderDraft } from "#lib/utils/order-draft.js";

type Props = {
  draft: OrderDraft;
  zones: DeliveryZone[];
  /** The customer's saved addresses. */
  addresses: CustomerAddress[];
};

let { draft = $bindable(), zones, addresses }: Props = $props();

const FEE_BY_HAND = "by-hand";

const deliveryOptions = [
  { value: "pickup", label: "Recojo en tienda" },
  { value: "ship", label: "Envío a domicilio" },
];
const zoneOptions = $derived([
  { value: FEE_BY_HAND, label: "Sin zona: costo a mano" },
  ...zones.map(({ id, name, fee_cents }) => ({
    value: id,
    label: `${name} · S/ ${formatCents(fee_cents)}`,
  })),
]);
const addressOptions = $derived(
  addresses.map(({ id, line, district }) => ({
    value: id,
    label: [line, district].filter(Boolean).join(", "),
  })),
);

function setDelivery(value: string | null) {
  draft.delivery = value === "ship" ? "ship" : "pickup";
}

function setZone(value: string | null) {
  draft.zoneId = value === FEE_BY_HAND ? "" : (value ?? "");
}

function useAddress(id: string | null) {
  const saved = addresses.find((address) => address.id === id);
  if (!saved) return;

  draft.address = {
    line: saved.line,
    district: saved.district ?? "",
    city: saved.city ?? "",
    reference: saved.reference ?? "",
  };
}
</script>

<div>
	<SegmentedControl aria-label="Cómo lo recibe" options={deliveryOptions} value={draft.delivery} onValueChange={setDelivery} />

	{#if draft.delivery === "ship"}
		<Columns>
			<Select label="Zona" options={zoneOptions} value={draft.zoneId || FEE_BY_HAND} onValueChange={setZone} />
			{#if !draft.zoneId}
				<TextField label="Costo de envío (S/)" inputmode="decimal" autocomplete="off" bind:value={draft.fee} />
			{/if}
		</Columns>
		{#if addressOptions.length > 0}
			<Select label="Usar una dirección guardada" options={addressOptions} placeholder="Elige una" onValueChange={useAddress} />
		{/if}
		<TextField label="Dirección" autocomplete="off" bind:value={draft.address.line} />
		<Columns>
			<TextField label="Distrito (opcional)" autocomplete="off" bind:value={draft.address.district} />
			<TextField label="Ciudad (opcional)" autocomplete="off" bind:value={draft.address.city} />
		</Columns>
		<TextField label="Referencia (opcional)" autocomplete="off" bind:value={draft.address.reference} />
	{/if}
</div>

<style>
	div {
		display: grid;
		gap: var(--space-4);
	}
</style>
