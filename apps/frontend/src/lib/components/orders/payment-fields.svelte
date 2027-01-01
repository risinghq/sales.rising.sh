<script lang="ts" module>
export type PaymentForm = {
  /** The amount in soles, as typed. */
  amount: string;
  methodId: string | null;
  reference: string;
};

export type PaymentProblems = { amount?: string; method?: string };
</script>

<script lang="ts">
import type { PaymentMethod } from "@vendeya/types";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";

type Props = {
  form: PaymentForm;
  problems?: PaymentProblems;
  methods: PaymentMethod[];
};

let { form = $bindable(), problems = {}, methods }: Props = $props();

const options = $derived(
  methods.map(({ id, name }) => ({ value: id, label: name })),
);
</script>

<div>
	<TextField label="Monto en soles" bind:value={form.amount} inputmode="decimal" autocomplete="off" error={problems.amount} />
	<Select label="Método" {options} bind:value={form.methodId} placeholder="Elegir" error={problems.method} />
	<TextField label="Número de operación (opcional)" bind:value={form.reference} autocomplete="off" />
</div>

<style>
	div {
		display: grid;
		gap: var(--space-4);
	}
</style>
