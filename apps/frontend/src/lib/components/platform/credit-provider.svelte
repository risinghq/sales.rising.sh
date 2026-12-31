<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import SettingRow from "#lib/components/shared/setting-row.svelte";
import { savePlatformSettings } from "#lib/utils/platform-settings.js";

type Props = {
  name: string;
  /** The setting that suspends it. */
  setting: "force_fnb_down" | "force_gaso_down";
  isSuspended: boolean;
};

let { name, setting, isSuspended }: Props = $props();

let isSaving = $state(false);

async function suspend(isWanted: boolean): Promise<boolean> {
  isSaving = true;
  try {
    await savePlatformSettings({ [setting]: String(isWanted) });
    await invalidateAll();
    toast.success(isWanted ? `${name} suspendido` : `${name} reanudado`);
    return true;
  } catch {
    toast.error(`No se pudo cambiar ${name}`);
    return false;
  } finally {
    isSaving = false;
  }
}
</script>

<SettingRow title={name} about={isSuspended ? "Suspendido: ningún negocio lo consulta." : "Se consulta en cada verificación."}>
	{#if isSuspended}
		<Button pending={isSaving} onclick={() => void suspend(false)}>Reanudar</Button>
	{:else}
		<ConfirmDialog
			action="Suspender"
			title="¿Suspender {name}?"
			description="Ningún negocio lo consultará hasta que lo reanudes. El asistente usará el otro proveedor si responde."
			onconfirm={() => suspend(true)}
		/>
	{/if}
</SettingRow>
