<script lang="ts">
import type { PaymentMethod } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { parseCents } from "#lib/utils/money.js";
import PaymentFields, {
  type PaymentForm,
  type PaymentProblems,
} from "./payment-fields.svelte";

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

let isOpen = $state(false);
let isSaving = $state(false);
let form = $state(emptyForm());
let problems = $state<PaymentProblems>({});

/** Starts on what is still owed: most customers pay the rest at once. */
function emptyForm(): PaymentForm {
  return {
    amount: owedCents > 0 ? (owedCents / 100).toFixed(2) : "",
    methodId: methods.length === 1 ? (methods[0]?.id ?? null) : null,
    reference: "",
  };
}

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  form = emptyForm();
  problems = {};
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  const cents = parseCents(form.amount);
  const isAmountValid = cents !== null && cents > 0;
  problems = {
    amount: isAmountValid ? undefined : "Ingresa un monto válido",
    method: form.methodId ? undefined : "Elige un método de pago",
  };
  if (!isAmountValid || !form.methodId) return;

  isSaving = true;
  const isSaved = await onsave({
    method_id: form.methodId,
    amount_cents: cents,
    reference: form.reference.trim() || null,
  });
  isSaving = false;

  if (isSaved) isOpen = false;
}
</script>

<Dialog open={isOpen} onOpenChange={show} trigger="Registrar pago" title="Registrar pago" closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<PaymentFields bind:form {problems} {methods} />
	</form>

	{#snippet actions()}
		<DialogClose>Volver</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Registrar pago</Button>
	{/snippet}
</Dialog>
