<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import type { UserRole } from "@vendeya/types";
import { invalidateAll } from "$app/navigation";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { fetchApi } from "#lib/utils/api.js";
import { roleOptions } from "#lib/utils/roles.js";
import { memberProblem } from "./member-refusal.js";
import RoleRights from "./role-rights.svelte";
import type { Member } from "./types.js";

let { member }: { member: Member } = $props();

let role = $derived<UserRole>(member.role);

async function save() {
  try {
    await fetchApi(`/api/admin/users/${member.id}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    await invalidateAll();
    toast.success("Rol cambiado");
  } catch (error) {
    toast.error(memberProblem(error, "No se pudo cambiar el rol"));
  }
}
</script>

<RecordSection title="Rol">
	<div class="form">
		<Select
			aria-label="Rol"
			options={roleOptions}
			value={role}
			onValueChange={(value) => (role = value as UserRole)}
		/>
		{#if role !== member.role}
			<Button variant="primary" onclick={save}>Cambiar rol</Button>
			<Button variant="ghost" onclick={() => (role = member.role)}>Descartar</Button>
		{/if}
	</div>
	<RoleRights {role} />
</RecordSection>

<style>
	.form {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-end: var(--space-4);
	}
</style>
