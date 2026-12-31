<script lang="ts">
import type { UserRole } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import CopyLine from "#lib/components/shared/copy-line.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { roleOptions } from "#lib/utils/roles.js";
import RoleRights from "./role-rights.svelte";

const formId = $props.id();

let isOpen = $state(false);
let isSaving = $state(false);
let email = $state("");
let emailError = $state<string | undefined>();
let role = $state<UserRole>("sales_agent");
/** The new invitation's link. The server never answers it again. */
let link = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  email = "";
  emailError = undefined;
  role = "sales_agent";
  link = undefined;
}

async function invite(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  emailError = email.trim() ? undefined : "Escribe el correo de la persona";
  if (emailError) return;

  isSaving = true;
  try {
    const created = await fetchApi<{ link: string }>("/api/admin/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), role }),
    });
    link = created.link;
    await invalidateAll();
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      emailError = "Esa persona ya está en el equipo";
    else if (error instanceof ApiError && error.status === 400)
      emailError = "Escribe un correo válido, como ana@negocio.pe";
    else toast.error("No se pudo crear la invitación");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog
	open={isOpen}
	onOpenChange={show}
	trigger="Invitar"
	variant="primary"
	title={link ? "Envía este enlace" : "Invitar al equipo"}
	description={link
		? `Es para ${email.trim()}, vale 7 días y sirve una sola vez. Cópialo ahora: no se vuelve a mostrar.`
		: "Te damos un enlace para que se lo envíes a la persona."}
	closeOnOutsidePress={false}
>
	{#if link}
		<CopyLine text={link} />
	{:else}
		<form id={formId} onsubmit={invite} novalidate>
			<TextField label="Correo" type="email" bind:value={email} autocomplete="off" error={emailError} />
			<Select
				label="Rol"
				options={roleOptions}
				value={role}
				onValueChange={(value) => (role = value as UserRole)}
			/>
			<RoleRights {role} />
		</form>
	{/if}

	{#snippet actions()}
		{#if link}
			<DialogClose>Listo</DialogClose>
		{:else}
			<DialogClose>Cancelar</DialogClose>
			<Button type="submit" form={formId} variant="primary" pending={isSaving}>Crear enlace</Button>
		{/if}
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}
</style>
