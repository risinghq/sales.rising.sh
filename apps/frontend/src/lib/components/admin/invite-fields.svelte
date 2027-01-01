<script lang="ts">
import type { UserRole } from "@vendeya/types";
import { TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { roleOptions } from "#lib/utils/roles.js";
import RoleRights from "./role-rights.svelte";

type Props = { email: string; role: UserRole; emailError?: string };

let { email = $bindable(), role = $bindable(), emailError }: Props = $props();
</script>

<div>
	<TextField label="Correo" type="email" bind:value={email} autocomplete="off" error={emailError} />
	<Select
		label="Rol"
		options={roleOptions}
		value={role}
		onValueChange={(value) => (role = value as UserRole)}
	/>
	<RoleRights {role} />
</div>

<style>
	div {
		display: grid;
		gap: var(--space-4);
	}
</style>
