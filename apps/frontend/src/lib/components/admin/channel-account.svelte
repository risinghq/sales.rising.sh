<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import SettingRow from "#lib/components/shared/setting-row.svelte";
import SettingRows from "#lib/components/shared/setting-rows.svelte";
import { fetchApi } from "#lib/utils/api.js";
import { formatPhone } from "#lib/utils/formatters.js";
import ChannelCredentials from "./channel-credentials.svelte";
import type { ChannelAccount } from "./types.js";

let { account }: { account: ChannelAccount } = $props();

let isSaving = $state(false);

const channel = $derived(
  account.channel_type === "instagram" ? "Instagram" : "WhatsApp",
);
const address = $derived.by(() => {
  const shown = account.display_phone_number;
  if (!shown) return null;
  return account.channel_type === "instagram" ? shown : formatPhone(shown);
});

const standing = $derived.by(() => {
  if (!account.has_access_token)
    return {
      title: "Falta conectarlo",
      about: "Recibirá mensajes cuando tenga su token de acceso de Meta.",
    };
  if (account.status === "active")
    return {
      title: "Recibe mensajes",
      about: "Lo que te escriben aquí llega a Conversaciones.",
    };
  return {
    title: "En pausa",
    about: "Los mensajes que lleguen mientras tanto se pierden.",
  };
});

const name = $derived(account.label || address || channel);
const summary = $derived(
  [channel, address].filter((part) => part && part !== name).join(", "),
);

async function setStatus(status: "active" | "disabled"): Promise<boolean> {
  if (isSaving) return false;

  isSaving = true;
  try {
    await fetchApi(`/api/admin/channels/${account.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await invalidateAll();
    toast.success(status === "active" ? "Ya recibe mensajes" : "En pausa");
    return true;
  } catch {
    toast.error("No se pudo hacer el cambio");
    return false;
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title={name} {summary}>
	<SettingRows>
		<SettingRow title={standing.title} about={standing.about}>
			{#if account.status === "active" && account.has_access_token}
				<ConfirmDialog
					action="Pausar"
					title="¿Pausar {name}?"
					description="Los mensajes que te escriban aquí no llegarán al panel y nadie los responderá. Puedes activarlo otra vez."
					onconfirm={() => setStatus("disabled")}
				/>
			{:else if account.has_access_token}
				<Button pending={isSaving} onclick={() => void setStatus("active")}>Activar</Button>
			{/if}
		</SettingRow>
		<SettingRow
			title="Conexión con Meta"
			about={account.has_app_secret
				? "Tokens y dirección de avisos de tu app de Meta."
				: "Falta la clave secreta de tu app de Meta."}
		>
			<ChannelCredentials {account} />
		</SettingRow>
	</SettingRows>
</RecordSection>
