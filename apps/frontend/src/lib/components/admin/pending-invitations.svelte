<script lang="ts">
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import SettingRow from "#lib/components/shared/setting-row.svelte";
import SettingRows from "#lib/components/shared/setting-rows.svelte";
import { fetchApi } from "#lib/utils/api.js";
import { formatDate } from "#lib/utils/formatters.js";
import { roleLabel } from "#lib/utils/roles.js";
import type { Invitation } from "./types.js";

let { invitations }: { invitations: Invitation[] } = $props();

async function revoke({ id }: Invitation): Promise<boolean> {
  try {
    await fetchApi(`/api/admin/invitations/${id}`, { method: "DELETE" });
    await invalidateAll();
    toast.success("Invitación anulada");
    return true;
  } catch {
    toast.error("No se pudo anular la invitación");
    return false;
  }
}
</script>

<RecordSection title="Invitaciones sin usar">
	<SettingRows>
		{#each invitations as invitation (invitation.id)}
			<SettingRow
				title={invitation.email}
				about="{roleLabel(invitation.role)}, vence el {formatDate(invitation.expires_at)}"
			>
				<ConfirmDialog
					action="Anular"
					title="¿Anular esta invitación?"
					description="El enlace que enviaste a {invitation.email} deja de servir. Puedes crear otro."
					onconfirm={() => revoke(invitation)}
				/>
			</SettingRow>
		{/each}
	</SettingRows>
</RecordSection>
