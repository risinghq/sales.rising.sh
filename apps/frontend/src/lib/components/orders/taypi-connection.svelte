<script lang="ts" module>
export type TaypiStatus = {
  connected: boolean;
  environment: "sandbox" | "production" | null;
  webhook_url: string;
  domain: string;
};
</script>

<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextField } from "@risinghq/ui/svelte/field";
import { PasswordField } from "@risinghq/ui/svelte/password-field";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import CopyLine from "#lib/components/shared/copy-line.svelte";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { ApiError, fetchApi } from "#lib/utils/api.js";

let { status }: { status: TaypiStatus } = $props();

const formId = $props.id();

let isOpen = $state(false);
let isSaving = $state(false);
let publicKey = $state("");
let secretKey = $state("");
let webhookSecret = $state("");
let problem = $state<string | undefined>();

const summary = $derived.by(() => {
  if (!status.connected) return "Sin conectar";
  return status.environment === "sandbox"
    ? "Conectado, en modo de prueba"
    : "Conectado";
});

function show(open: boolean) {
  isOpen = open;
  if (!open) return;

  publicKey = "";
  secretKey = "";
  webhookSecret = "";
  problem = undefined;
}

async function connect(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  isSaving = true;
  problem = undefined;
  try {
    const saved = await fetchApi<{
      business_name: string | null;
      webhook_matches: boolean | null;
    }>("/api/admin/taypi", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        public_key: publicKey,
        secret_key: secretKey,
        webhook_secret: webhookSecret,
      }),
    });
    await invalidateAll();
    toast.success(
      saved.business_name
        ? `TAYPI conectado: ${saved.business_name}`
        : "TAYPI conectado",
    );
    if (saved.webhook_matches === false)
      toast.info("Falta pegar la dirección de avisos en tu panel de TAYPI");
    isOpen = false;
  } catch (error) {
    problem =
      error instanceof ApiError && error.status === 400
        ? error.message
        : "No se pudo conectar TAYPI. Inténtalo otra vez.";
  } finally {
    isSaving = false;
  }
}

async function disconnect(): Promise<boolean> {
  try {
    await fetchApi("/api/admin/taypi", { method: "DELETE" });
    await invalidateAll();
    toast.success("TAYPI desconectado");
    return true;
  } catch {
    toast.error("No se pudo desconectar TAYPI");
    return false;
  }
}
</script>

<RecordSection title="Cobros con TAYPI" {summary}>
	<p>Envía un enlace para pagar con Yape, Plin o la app del banco. El pago se confirma solo en el pedido.</p>

	<div class="actions">
		<Dialog
			open={isOpen}
			onOpenChange={show}
			trigger={status.connected ? "Cambiar claves" : "Conectar TAYPI"}
			title={status.connected ? "Cambiar las claves de TAYPI" : "Conectar TAYPI"}
			closeOnOutsidePress={false}
		>
			<form id={formId} onsubmit={connect} novalidate>
				<div class="step">
					En tu panel de TAYPI, en Integraciones, registra este dominio:
					<CopyLine text={status.domain} />
				</div>
				<div class="step">
					En Webhooks, pega esta dirección para recibir los avisos de pago:
					<CopyLine text={status.webhook_url} />
				</div>
				<p>Luego copia aquí tus claves:</p>
				<TextField label="Clave pública" bind:value={publicKey} autocomplete="off" placeholder="taypi_pk_live_…" />
				<PasswordField label="Clave secreta" bind:value={secretKey} autocomplete="off" placeholder="taypi_sk_live_…" />
				<PasswordField label="Secreto del webhook" bind:value={webhookSecret} autocomplete="off" />
				{#if problem}<p class="problem" role="alert">{problem}</p>{/if}
			</form>

			{#snippet actions()}
				<DialogClose>Cancelar</DialogClose>
				<Button type="submit" form={formId} variant="primary" pending={isSaving}>
					{status.connected ? "Guardar claves" : "Conectar"}
				</Button>
			{/snippet}
		</Dialog>

		{#if status.connected}
			<ConfirmDialog
				action="Desconectar"
				title="¿Desconectar TAYPI?"
				description="Los enlaces de pago que ya enviaste dejan de funcionar. Los pagos confirmados se conservan."
				onconfirm={disconnect}
			/>
		{/if}
	</div>
</RecordSection>

<style>
	p {
		color: var(--fg-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-3);
	}

	form,
	.step {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.step {
		gap: var(--space-2);
	}

	.problem {
		color: var(--danger);
	}
</style>
