<script lang="ts">
import type { CampaignSummary, MessageTemplate } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { Note } from "@risinghq/ui/svelte/elements";
import { toast } from "@risinghq/ui/svelte/toast";
import { invalidateAll } from "$app/navigation";
import Facts from "#lib/components/shared/facts.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { formatDateTime, pluralize } from "#lib/utils/formatters.js";
import { formatCents } from "#lib/utils/money.js";
import { audienceText } from "./campaign-draft.js";
import { CAMPAIGN_STATUS, readableName, refusalText } from "./labels.js";
import MessagePreview from "./message-preview.svelte";

type Props = {
  open: boolean;
  campaign: CampaignSummary;
  template: MessageTemplate | undefined;
  productName: (id: string) => string | undefined;
};

let { open = $bindable(), campaign, template, productName }: Props = $props();

let wantsToCancel = $state(false);

const canCancel = $derived(
  campaign.status === "scheduled" && auth.canManageCampaigns,
);
const isAsking = $derived(wantsToCancel && canCancel);

// Each opening starts on the details, however the last one closed.
$effect.pre(() => {
  if (open) wantsToCancel = false;
});

const dateText = (date: number | null) => (date ? formatDateTime(date) : null);

const { results } = $derived(campaign);
const hasLeft = $derived(["sending", "sent"].includes(campaign.status));

const about = $derived([
  { label: "Estado", value: CAMPAIGN_STATUS[campaign.status].label },
  { label: "Para", value: audienceText(campaign.audience, productName) },
  {
    label: campaign.sent_at ? "Salió" : "Sale",
    value: dateText(campaign.sent_at ?? campaign.scheduled_at),
  },
  { label: "Plantilla", value: readableName(campaign.template_name ?? "") },
]);

const outcome = $derived([
  { label: "Personas", value: String(results.targeted) },
  { label: "Enviados", value: String(results.sent) },
  { label: "Entregados", value: String(results.delivered) },
  { label: "Leídos", value: String(results.read) },
  { label: "Respondieron", value: String(results.replied) },
  {
    label: "Ventas",
    value: results.orders
      ? `S/ ${formatCents(results.orders_total_cents)} en ${results.orders} ${pluralize(results.orders, "pedido", "pedidos")}, 7 días después`
      : null,
  },
  { label: "Fallaron", value: results.failed ? String(results.failed) : null },
  {
    label: "Omitidos",
    value: results.skipped
      ? `${results.skipped}, por darse de baja o haber recibido otra promoción`
      : null,
  },
]);

async function cancel() {
  try {
    await fetchApi(`/api/campaigns/${campaign.id}/cancel`, { method: "POST" });
    toast.success("Campaña cancelada");
    open = false;
  } catch (error) {
    const isGone = error instanceof ApiError && error.status === 404;
    toast.error(
      isGone
        ? "La campaña ya salió, así que no se pudo cancelar"
        : "No se pudo cancelar la campaña",
    );
  }
  await invalidateAll();
}
</script>

<Dialog
	bind:open
	title={campaign.name}
	description={isAsking ? "Si la cancelas, no se envía a nadie. Queda en la lista como cancelada." : undefined}
>
	<div class="details">
		{#if campaign.status === "failed"}
			<Note tone="danger" title="No se envió a nadie">
				{refusalText(campaign.failure_reason) ?? "Crea la campaña otra vez para enviarla."}
			</Note>
		{/if}
		{#if template}
			<MessagePreview body={template.body} params={campaign.params.length ? campaign.params : template.params} />
		{/if}
		<Facts facts={about} />
		{#if hasLeft}
			<h3>Resultados</h3>
			<Facts facts={outcome} />
		{/if}
	</div>

	{#snippet actions()}
		{#if isAsking}
			<Button onclick={() => (wantsToCancel = false)}>Volver</Button>
			<Button variant="danger" onclick={cancel}>Cancelar campaña</Button>
		{:else}
			{#if canCancel}
				<Button variant="ghost" onclick={() => (wantsToCancel = true)}>Cancelar campaña</Button>
			{/if}
			<DialogClose>Cerrar</DialogClose>
		{/if}
	{/snippet}
</Dialog>

<style>
	.details {
		display: grid;
		gap: var(--space-4);
	}

	h3 {
		padding-block-start: var(--space-4);
		border-block-start: 1px solid var(--border);
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}
</style>
