<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { MIN_PASSWORD_LENGTH } from "@vendeya/types";
import { goto, invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import SettingRow from "#lib/components/shared/setting-row.svelte";
import SettingRows from "#lib/components/shared/setting-rows.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { fetchApi } from "#lib/utils/api.js";
import { PASSWORD_TOO_SHORT_MESSAGE } from "#lib/utils/password.js";
import { memberProblem } from "./member-refusal.js";
import type { Member } from "./types.js";

type Props = {
  member: Member;
  /** Whether the account itself is out of this admin's hands. */
  isLocked: boolean;
};

let { member, isLocked }: Props = $props();

const formId = $props.id();
const memberPath = $derived(`/api/admin/users/${member.id}`);

let isOpen = $state(false);
let isSaving = $state(false);
let password = $state("");
let passwordError = $state<string | undefined>();

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  password = "";
  passwordError = undefined;
}

async function setPassword(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  passwordError =
    password.length < MIN_PASSWORD_LENGTH
      ? PASSWORD_TOO_SHORT_MESSAGE
      : undefined;
  if (passwordError) return;

  isSaving = true;
  try {
    await fetchApi(`${memberPath}/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword: password }),
    });
    toast.success("Contraseña cambiada");
    isOpen = false;
  } catch (error) {
    toast.error(memberProblem(error, "No se pudo cambiar la contraseña"));
  } finally {
    isSaving = false;
  }
}

async function setActive(isActive: boolean): Promise<boolean> {
  try {
    await fetchApi(`${memberPath}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    await invalidateAll();
    toast.success(isActive ? "Acceso devuelto" : "Acceso suspendido");
    return true;
  } catch (error) {
    toast.error(memberProblem(error, "No se pudo cambiar el acceso"));
    return false;
  }
}

async function leave(): Promise<boolean> {
  try {
    await fetchApi(`${memberPath}/membership`, { method: "DELETE" });
    toast.success(`${member.name} ya no está en el equipo`);
    await goto(businessPath("/admin/users"));
    return true;
  } catch (error) {
    toast.error(memberProblem(error, "No se pudo quitar del equipo"));
    return false;
  }
}
</script>

<RecordSection title="Acceso">
	{#if isLocked}
		<p class="locked">Esta cuenta es del equipo de VendeYa. Aquí solo puedes quitarla de tu negocio.</p>
	{/if}

	<SettingRows>
		{#if !isLocked}
			<SettingRow title="Contraseña" about="Ponle una nueva si la olvidó y compártela con la persona.">
				<Dialog
					open={isOpen}
					onOpenChange={show}
					trigger="Cambiar"
					variant="ghost"
					title="Nueva contraseña"
					description="{member.name} entrará con ella desde ahora."
					closeOnOutsidePress={false}
				>
					<form id={formId} onsubmit={setPassword} novalidate>
						<PasswordField
							label="Contraseña"
							description="Mínimo {MIN_PASSWORD_LENGTH} caracteres."
							bind:value={password}
							autocomplete="new-password"
							error={passwordError}
						/>
					</form>

					{#snippet actions()}
						<DialogClose>Cancelar</DialogClose>
						<Button type="submit" form={formId} variant="primary" pending={isSaving}>Cambiar contraseña</Button>
					{/snippet}
				</Dialog>
			</SettingRow>
			<SettingRow
				title={member.is_active ? "Puede entrar al panel" : "No puede entrar al panel"}
				about={member.is_active
					? "Suspende su cuenta si no debe entrar por un tiempo. Sigue en el equipo."
					: "Sigue en el equipo, pero su cuenta está suspendida."}
			>
				{#if member.is_active}
					<ConfirmDialog
						action="Suspender"
						title="¿Suspender a {member.name}?"
						description="No podrá entrar hasta que le devuelvas el acceso. Sus pedidos y conversaciones se conservan."
						onconfirm={() => setActive(false)}
					/>
				{:else}
					<Button variant="ghost" onclick={() => setActive(true)}>Devolver acceso</Button>
				{/if}
			</SettingRow>
		{/if}
		<SettingRow title="Quitar del equipo" about="Sus conversaciones quedan libres para otra persona.">
			<ConfirmDialog
				action="Quitar"
				title="¿Quitar a {member.name} del equipo?"
				description="Deja de ver este negocio y sus conversaciones quedan sin asignar. Para volver necesita otra invitación."
				onconfirm={leave}
			/>
		</SettingRow>
	</SettingRows>
</RecordSection>

<style>
	.locked {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
	}
</style>
