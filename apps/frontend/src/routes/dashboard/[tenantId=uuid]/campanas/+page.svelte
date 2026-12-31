<script lang="ts">
import {
  type CampaignSummary,
  type MessageTemplate,
  needsOrder,
} from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { EmptyState } from "@risinghq/ui/svelte/elements";
import { page } from "$app/state";
import CampaignDetails from "#lib/components/campaigns/campaign-details.svelte";
import CampaignDialog from "#lib/components/campaigns/campaign-dialog.svelte";
import CampaignTable from "#lib/components/campaigns/campaign-table.svelte";
import RemindersForm from "#lib/components/campaigns/reminders-form.svelte";
import TemplateDetails from "#lib/components/campaigns/template-details.svelte";
import TemplateDialog from "#lib/components/campaigns/template-dialog.svelte";
import TemplateTable from "#lib/components/campaigns/template-table.svelte";
import Page from "#lib/components/shared/page.svelte";
import QueueTabs from "#lib/components/shared/queue-tabs.svelte";
import ViewPanel from "#lib/components/shared/view-panel.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const VIEWS = [
  { id: "campanas", label: "Campañas" },
  { id: "plantillas", label: "Plantillas" },
  { id: "recordatorios", label: "Recordatorios" },
] as const;

const views = $derived(
  VIEWS.filter(({ id }) => id !== "recordatorios" || auth.canManageCampaigns),
);
/** A view the address does not name falls back to the first. */
const view = $derived(
  views.find(({ id }) => id === page.url.searchParams.get("vista"))?.id ??
    "campanas",
);
const tabs = $derived(
  views.map(({ id, label }) => ({
    label,
    href: pathOf(id),
    isCurrent: id === view,
  })),
);

/** A campaign names no order, so a template that does cannot fill itself. */
const usable = $derived(
  data.templates.filter(
    ({ status, params }) => status === "approved" && !needsOrder(params),
  ),
);

let isCampaignOpen = $state(false);
let isTemplateOpen = $state(false);

// The details keep their row while the dialog closes.
let campaignId = $state<string>();
let templateId = $state<string>();
let areCampaignDetailsOpen = $state(false);
let areTemplateDetailsOpen = $state(false);

const campaign = $derived(data.campaigns.find(({ id }) => id === campaignId));
const template = $derived(templateOf(templateId));

function pathOf(id: string) {
  return businessPath(`/campanas?vista=${id}`);
}

function templateOf(id: string | undefined) {
  return data.templates.find((each) => each.id === id);
}

function openCampaign({ id }: CampaignSummary) {
  campaignId = id;
  areCampaignDetailsOpen = true;
}

function openTemplate({ id }: MessageTemplate) {
  templateId = id;
  areTemplateDetailsOpen = true;
}
</script>

<Page icon="megaphone" title="Campañas" width="list" actions={auth.canManageCampaigns ? actions : undefined}>
	{#if view === "campanas"}
		<CampaignTable views={viewTabs} rows={data.campaigns} onopen={openCampaign} first={firstCampaign} />
	{:else if view === "plantillas"}
		<TemplateTable views={viewTabs} rows={data.templates} onopen={openTemplate} />
	{:else}
		<ViewPanel views={viewTabs} width="narrow">
			<RemindersForm settings={data.reminders} templates={data.templates} />
		</ViewPanel>
	{/if}
</Page>

{#snippet viewTabs()}<QueueTabs label="Vistas de campañas" {tabs} />{/snippet}

{#snippet actions()}
	{#if view === "campanas" && usable.length > 0}
		<Button size="sm" variant="primary" onclick={() => (isCampaignOpen = true)}>Nueva campaña</Button>
	{:else if view === "plantillas"}
		<Button size="sm" variant="primary" onclick={() => (isTemplateOpen = true)}>Nueva plantilla</Button>
	{/if}
{/snippet}

{#snippet firstCampaign()}
	{#if usable.length > 0}
		<EmptyState title="Todavía no hay campañas" description="Elige una plantilla aprobada, a quién va y cuándo sale." />
	{:else}
		<EmptyState
			title="Primero necesitas una plantilla aprobada"
			description="WhatsApp solo deja escribir a un grupo de clientes con un mensaje que Meta aprobó."
			actions={toTemplates}
		/>
	{/if}
{/snippet}

{#snippet toTemplates()}<LinkButton href={pathOf("plantillas")}>Ver plantillas</LinkButton>{/snippet}

{#if auth.canManageCampaigns}
	<CampaignDialog
		bind:open={isCampaignOpen}
		templates={usable}
		products={data.products}
		categories={data.categories}
		minDays={data.reminders.marketing_min_interval_days}
	/>
	<TemplateDialog bind:open={isTemplateOpen} />
{/if}

{#if campaign}
	<CampaignDetails
		bind:open={areCampaignDetailsOpen}
		{campaign}
		template={templateOf(campaign.template_id)}
		productName={(id) => data.products.find((product) => product.id === id)?.name}
	/>
{/if}
{#if template}
	<TemplateDetails bind:open={areTemplateDetailsOpen} {template} />
{/if}
