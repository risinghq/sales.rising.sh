<script lang="ts">
import type { PaymentMethod } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { parseCents } from "#lib/utils/money.js";

export type NewPayment = {
  method_id: string;
  amount_cents: number;
  reference: string | null;
};

type Props = {
  /** What is left to pay once the waiting payments are confirmed. */
  owedCents: number;
  methods: PaymentMethod[];
  /** Saves it and answers whether that worked. */
  onsave: (payment: NewPayment) => Promise<boolean>;
};

let { owedCents, methods, onsave }: Props = $props();

const formId = $props.id();
const options = $derived(
  methods.map((method) => ({ value: method.id, label: method.name })),
);

let isOpen = $state(false);
let isSaving = $state(false);
let amount = $state("");
let methodId = $state<string | null>(null);
let reference = $state("");
let errors = $state<{ amount?: string; method?: string }>({});

/** Opens on what is still owed: most customers pay the rest at once. */
function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  amount = owedCents > 0 ? (owedCents / 100).toFixed(2) : "";
  methodId = methods.length === 1 ? (methods[0]?.id ?? null) : null;
  reference = "";
  errors = {};
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  const cents = parseCents(amount);
  const isAmountValid = cents !== null && cents > 0;
  errors = {
    amount: isAmountValid ? undefined : "Ingresa un monto válido",
    method: methodId ? undefined : "Elige un método de pago",
  };
  if (!isAmountValid || !methodId) return;

  isSaving = true;
  const isSaved = await onsave({
    method_id: methodId,
    amount_cents: cents,
    reference: reference.trim() || null,
  });
  isSaving = false;

  if (isSaved) isOpen = false;
}
</script>

<Dialog open={isOpen} onOpenChange={show} trigger="Registrar pago" title="Registrar pago" closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<TextField label="Monto en soles" bind:value={amount} inputmode="decimal" autocomplete="off" error={errors.amount} />
		<Select label="Método" {options} value={methodId} onValueChange={(value) => (methodId = value)} placeholder="Elegir" error={errors.method} />
		<TextField label="Número de operación (opcional)" bind:value={reference} autocomplete="off" />
	</form>

	{#snippet actions()}
		<DialogClose>Volver</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Registrar pago</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}
</style>
