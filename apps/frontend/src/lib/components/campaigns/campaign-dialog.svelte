<script lang="ts">
import { AUDIENCE_KINDS, type MessageTemplate } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { Combobox } from "@risinghq/ui/svelte/combobox";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { fetchApi } from "#lib/utils/api.js";
import { pluralize } from "#lib/utils/formatters.js";
import { useAudienceCount } from "./audience-count.svelte.js";
import {
  audienceOf,
  campaignProblems,
  emptyCampaign,
} from "./campaign-draft.js";
import { readableName, refusalOf } from "./labels.js";
import MessagePreview from "./message-preview.svelte";

type Props = {
  open: boolean;
  /** The approved ones that name no order. */
  templates: MessageTemplate[];
  products: { id: string; name: string }[];
  categories: string[];
  /** Days between two promotions to the same person. */
  minDays: number;
};

let {
  open = $bindable(),
  templates,
  products,
  categories,
  minDays,
}: Props = $props();

const formId = $props.id();

const AUDIENCE_LABEL: Record<(typeof AUDIENCE_KINDS)[number], string> = {
  all: "Todos los clientes",
  category: "Quienes compraron de una categoría",
  product: "Quienes compraron un producto",
  inactive: "Quienes dejaron de comprar",
  phones: "Una lista de números",
};

const audienceOptions = AUDIENCE_KINDS.map((kind) => ({
  value: kind,
  label: AUDIENCE_LABEL[kind],
}));

const TIMES = [
  { value: "now" as const, label: "Ahora" },
  { value: "later" as const, label: "Programar" },
];

let draft = $state(emptyCampaign());
let wasSent = $state(false);
let refusal = $state<string>();
let isSaving = $state(false);

const template = $derived(templates.find(({ id }) => id === draft.templateId));
const count = useAudienceCount(() => (open ? audienceOf(draft) : null));
const people = $derived(
  count.current.state === "counted" ? count.current.people : null,
);

/** Shown from the first attempt on, and gone as soon as each is fixed. */
const problems = $derived.by(() => {
  if (!wasSent) return {};

  const found = campaignProblems(draft);
  if (people === 0) found.audience = "Elige a quién enviarla";
  return found;
});

const submitLabel = $derived.by(() => {
  if (draft.when === "later") return "Programar";
  return people ? `Enviar a ${people}` : "Enviar";
});

const reach = $derived.by(() => {
  switch (count.current.state) {
    case "none":
      return "";
    case "counting":
      return "Contando…";
    case "failed":
      return "No se pudo contar a cuántas personas llega.";
    case "counted":
      return people === 0
        ? "Nadie cumple esta condición."
        : `${people} ${pluralize(people ?? 0, "persona", "personas")}.`;
  }
});

const skipped = $derived(
  template?.category === "marketing"
    ? `No llega a quien se dio de baja ni a quien recibió otra promoción en ${minDays} ${pluralize(minDays, "día", "días")}.`
    : "",
);

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = {
      ...emptyCampaign(),
      templateId: templates.length === 1 ? (templates[0]?.id ?? null) : null,
    };
    wasSent = false;
    refusal = undefined;
  });
});

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  refusal = undefined;
  wasSent = true;
  if (Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    const isLater = draft.when === "later";
    await fetchApi("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name.trim(),
        template_id: draft.templateId,
        audience: audienceOf(draft),
        scheduled_at: isLater ? new Date(draft.scheduledAt).getTime() : null,
      }),
    });
    await invalidateAll();
    toast.success(
      isLater
        ? "Campaña programada"
        : "La campaña empieza a salir en un minuto",
    );
    open = false;
  } catch (error) {
    refusal = refusalOf(error, "No se pudo crear la campaña");
  } finally {
    isSaving = false;
  }
}
</script>

<Dialog
	bind:open
	title="Nueva campaña"
	closeOnOutsidePress={false}
	style="width: min(36rem, calc(100% - 2 * var(--page-margin)))"
>
	<form id={formId} onsubmit={save} novalidate>
		<TextField
			label="Nombre"
			description="Solo lo ve tu equipo."
			bind:value={draft.name}
			error={problems.name}
			autocomplete="off"
			placeholder="Ej. Verano 2027"
		/>

		<Select
			label="Plantilla"
			options={templates.map(({ id, name }) => ({ value: id, label: readableName(name) }))}
			bind:value={draft.templateId}
			placeholder="Elige el mensaje"
			error={problems.templateId}
		/>
		{#if template}<MessagePreview body={template.body} params={template.params} />{/if}

		<div class="audience">
			<Select
				label="Para"
				options={audienceOptions}
				value={draft.audienceKind}
				onValueChange={(kind) => (draft.audienceKind = (kind ?? "all") as typeof draft.audienceKind)}
			/>

			{#if draft.audienceKind === "category"}
				<Select
					label="Categoría"
					options={categories.map((category) => ({ value: category, label: category }))}
					bind:value={draft.category}
					placeholder="Elige una categoría"
					error={problems.audience}
				/>
			{:else if draft.audienceKind === "product"}
				<Combobox
					label="Producto"
					options={products.map(({ id, name }) => ({ value: id, label: name }))}
					bind:value={draft.productId}
					placeholder="Nombre del producto"
					empty="Ningún producto coincide"
					error={problems.audience}
				/>
			{:else if draft.audienceKind === "inactive"}
				<NumberField label="Días sin comprar ni escribir" bind:value={draft.days} min={1} max={3650} error={problems.audience} />
			{:else if draft.audienceKind === "phones"}
				<TextareaField
					label="Números"
					description="Uno por línea o separados por comas."
					bind:value={draft.phones}
					rows={4}
					error={problems.audience}
					placeholder="987 654 321"
				/>
			{/if}

			<p class="hint" role="status">{reach} {skipped}</p>
			{#if draft.audienceKind === "all" && problems.audience}<p class="refusal">{problems.audience}</p>{/if}
		</div>

		<SegmentedControl aria-label="Cuándo sale" options={TIMES} bind:value={draft.when} />
		{#if draft.when === "later"}
			<TextField type="datetime-local" label="Fecha y hora" bind:value={draft.scheduledAt} error={problems.scheduledAt} />
		{/if}

		{#if refusal}<p class="refusal" role="alert">{refusal}</p>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>{submitLabel}</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.audience {
		display: grid;
		gap: var(--space-3);
	}

	.hint {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.refusal {
		color: var(--danger);
		font-size: var(--text-sm);
	}
</style>
