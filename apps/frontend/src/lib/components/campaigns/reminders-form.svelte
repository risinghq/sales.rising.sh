<script lang="ts">
import {
  type MessageTemplate,
  needsOrder,
  type ReminderSettings,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Switch } from "@risinghq/ui/svelte/checkbox";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { fetchApi } from "#lib/utils/api.js";
import { readableName, refusalOf } from "./labels.js";
import {
  draftOf,
  LIMITS,
  remindersBody,
  remindersProblems,
} from "./reminders-draft.js";

type Props = { settings: ReminderSettings; templates: MessageTemplate[] };

let { settings, templates }: Props = $props();

let draft = $state(untrack(() => draftOf(settings)));
let wasSent = $state(false);
let isSaving = $state(false);

/** Shown from the first attempt on, and gone as soon as each is fixed. */
const problems = $derived(wasSent ? remindersProblems(draft) : {});

const cartOptions = $derived(optionsFor(draft.cart.templateId, () => true));
const inactiveOptions = $derived(
  optionsFor(draft.inactive.templateId, ({ params }) => !needsOrder(params)),
);

/** The approved ones that fit, and the one in use even if Meta paused it. */
function optionsFor(
  current: string | null,
  fits: (template: MessageTemplate) => boolean,
) {
  return templates
    .filter(
      (template) =>
        template.id === current ||
        (template.status === "approved" && fits(template)),
    )
    .map(({ id, name, status }) => ({
      value: id,
      label:
        status === "approved"
          ? readableName(name)
          : `${readableName(name)} (no se envía: falta que Meta la apruebe)`,
    }));
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  wasSent = true;
  if (Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    await fetchApi("/api/campaigns/settings/reminders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(remindersBody(draft)),
    });
    await invalidateAll();
    toast.success("Recordatorios guardados");
  } catch (error) {
    toast.error(refusalOf(error, "No se pudieron guardar los recordatorios"));
  } finally {
    isSaving = false;
  }
}
</script>

<form onsubmit={save} novalidate>
	<section>
		<Switch bind:checked={draft.cart.enabled}>Pedido sin pagar</Switch>
		<p>Le recuerda al cliente el pedido que dejó pendiente. Se envía una vez por pedido.</p>
		<div class="fields">
			<NumberField label="Horas de espera" bind:value={draft.cart.hours} min={1} max={LIMITS.hours} error={problems.cartHours} />
			<Select label="Plantilla" options={cartOptions} bind:value={draft.cart.templateId} placeholder="Elige el mensaje" error={problems.cartTemplate} />
		</div>
	</section>

	<section>
		<Switch bind:checked={draft.inactive.enabled}>Cliente que dejó de comprar</Switch>
		<p>Le escribe a quien no compra ni escribe hace un tiempo.</p>
		<div class="fields">
			<NumberField label="Días sin comprar ni escribir" bind:value={draft.inactive.days} min={1} max={LIMITS.days} error={problems.inactiveDays} />
			<Select label="Plantilla" options={inactiveOptions} bind:value={draft.inactive.templateId} placeholder="Elige el mensaje" error={problems.inactiveTemplate} />
		</div>
	</section>

	<section>
		<h2>Descanso entre promociones</h2>
		<p>Una persona no recibe otra promoción hasta que pasen estos días. Vale para campañas y recordatorios.</p>
		<div class="fields">
			<NumberField label="Días" bind:value={draft.minDays} min={1} max={LIMITS.minDays} error={problems.minDays} />
		</div>
	</section>

	<Button type="submit" variant="primary" pending={isSaving}>Guardar</Button>
</form>

<style>
	form {
		display: grid;
		justify-items: start;
		max-width: 40rem;
	}

	section {
		width: 100%;
		margin-block-end: var(--space-6);
		padding-block-end: var(--space-6);
		border-block-end: 1px solid var(--border);
	}

	h2 {
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}

	p {
		margin-block: var(--space-1) var(--space-4);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
		gap: var(--space-4);
		align-items: start;
	}
</style>
