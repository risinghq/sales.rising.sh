<script lang="ts">
import type { Customer } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import {
  type CustomerForm,
  customerBody,
  customerForm,
  customerFormProblems,
} from "#lib/utils/customer-form.js";
import CustomerFields from "./customer-fields.svelte";

type Props = {
  open: boolean;
  /** The customer to change. Without one, the dialog creates it. */
  customer?: Customer;
  /** What a new customer's form starts with. */
  start?: Partial<CustomerForm>;
  onsaved: (customer: Customer) => void | Promise<void>;
};

let { open = $bindable(), customer, start, onsaved }: Props = $props();

const formId = $props.id();

let form = $state(customerForm());
let errors = $state<ReturnType<typeof customerFormProblems>>({});
let isSaving = $state(false);

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    form = { ...customerForm(customer), ...start };
    errors = {};
  });
});

function send(): Promise<Customer> {
  return fetchApi<Customer>(
    customer ? `/api/customers/${customer.id}` : "/api/customers",
    {
      method: customer ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customerBody(form)),
    },
  );
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  errors = customerFormProblems(form);
  if (Object.keys(errors).length > 0) return;

  isSaving = true;
  try {
    const saved = await send();
    open = false;
    toast.success(customer ? "Cliente actualizado" : "Cliente creado");
    await onsaved(saved);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      errors = { phone: "Otro cliente ya tiene este teléfono" };
    else toast.error("No se pudo guardar el cliente");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog bind:open title={customer ? "Editar cliente" : "Nuevo cliente"} closeOnOutsidePress={false}>
	<form id={formId} onsubmit={save} novalidate>
		<CustomerFields bind:form {errors} />
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>
			{customer ? "Guardar" : "Crear cliente"}
		</Button>
	{/snippet}
</Dialog>
