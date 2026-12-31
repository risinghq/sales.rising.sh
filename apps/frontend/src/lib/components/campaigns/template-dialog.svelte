<script lang="ts">
import {
  PARAM_FIELDS,
  placeholders,
  TEMPLATE_BODY_MAX,
  TEMPLATE_LANGUAGES,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { tick, untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { FIELD_LABEL, languageLabel, refusalOf } from "./labels.js";
import MessagePreview from "./message-preview.svelte";
import {
  type Binding,
  bindingOf,
  emptyTemplate,
  metaName,
  paramsOf,
  templateProblems,
  withPlaceholder,
} from "./template-draft.js";

type Props = { open: boolean };

let { open = $bindable() }: Props = $props();

const formId = $props.id();

const CATEGORIES = [
  {
    value: "marketing" as const,
    label: "Promoción",
    hint: "Ofertas y novedades. No llega a quien se dio de baja.",
  },
  {
    value: "utility" as const,
    label: "Aviso",
    hint: "Sobre un pedido del cliente. Meta la rechaza si promociona algo.",
  },
];

const languages = TEMPLATE_LANGUAGES.map((language) => ({
  value: language,
  label: languageLabel(language),
}));

const sources = [
  ...PARAM_FIELDS.map((field) => ({ value: field, label: FIELD_LABEL[field] })),
  { value: "text", label: "Un texto fijo" },
];

let draft = $state(emptyTemplate());
let wasSent = $state(false);
let takenName = $state<string>();
let refusal = $state<string>();
let isSaving = $state(false);
let bodyField = $state<HTMLTextAreaElement>();

const hint = $derived(
  CATEGORIES.find(({ value }) => value === draft.category)?.hint,
);
const numbers = $derived(placeholders(draft.body));
const storedName = $derived(metaName(draft.name));

/** Shown from the first attempt on, and gone as soon as each is fixed. */
const problems = $derived(wasSent ? templateProblems(draft) : {});
const nameError = $derived(
  storedName && storedName === takenName
    ? "Ya tienes una plantilla con ese nombre en ese idioma."
    : problems.name,
);

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = emptyTemplate();
    wasSent = false;
    takenName = undefined;
    refusal = undefined;
  });
});

function bind(number: number, change: Partial<Binding>) {
  draft.bindings[number] = { ...bindingOf(draft, number), ...change };
}

/** Writes the next number at the caret and leaves the caret after it. */
async function addPlaceholder() {
  const position = bodyField?.selectionStart ?? draft.body.length;
  const before = draft.body.length;
  draft.body = withPlaceholder(draft.body, position);

  await tick();
  const caret = position + draft.body.length - before;
  bodyField?.focus();
  bodyField?.setSelectionRange(caret, caret);
}

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  refusal = undefined;
  wasSent = true;
  if (Object.keys(problems).length > 0) return;

  isSaving = true;
  try {
    await fetchApi("/api/campaigns/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: storedName,
        language: draft.language,
        category: draft.category,
        body: draft.body,
        params: paramsOf(draft),
      }),
    });
    await invalidateAll();
    toast.success("Plantilla enviada a revisión de Meta");
    open = false;
  } catch (error) {
    show(error);
  } finally {
    isSaving = false;
  }
}

function show(error: unknown) {
  const code = error instanceof ApiError ? error.code : undefined;
  const text = refusalOf(error, "No se pudo registrar la plantilla");

  if (code === "name_taken") takenName = storedName;
  else if (code === "meta_refused" && error instanceof ApiError)
    refusal = `Meta no aceptó la plantilla. ${error.detail ?? "Revisa el mensaje y vuelve a intentarlo."}`;
  else refusal = text;
}
</script>

<Dialog
	bind:open
	title="Nueva plantilla"
	description="Meta revisa el mensaje antes de que puedas enviarlo."
	closeOnOutsidePress={false}
	style="width: min(36rem, calc(100% - 2 * var(--page-margin)))"
>
	<form id={formId} onsubmit={save} novalidate>
		<TextField
			label="Nombre"
			description={storedName && storedName !== draft.name ? `En Meta: ${storedName}` : undefined}
			bind:value={draft.name}
			error={nameError}
			autocomplete="off"
			placeholder="Ej. Oferta de verano"
		/>

		<div>
			<SegmentedControl aria-label="Tipo de mensaje" options={CATEGORIES} bind:value={draft.category} />
			<p class="hint">{hint}</p>
		</div>

		<div class="body">
			<TextareaField
				label="Mensaje"
				bind:value={draft.body}
				ref={(field) => (bodyField = field)}
				rows={4}
				maxlength={TEMPLATE_BODY_MAX}
				error={problems.body}
				placeholder="Ej. Hola, tenemos polos nuevos desde S/ 39."
			/>
			<Button size="sm" onclick={addPlaceholder}>Agregar un dato del cliente</Button>
		</div>

		{#each numbers as number (number)}
			{const binding = $derived(bindingOf(draft, number))}
			<div class="binding">
				<Select
					label={`{{${number}}} muestra`}
					options={sources}
					value={binding.source}
					onValueChange={(source) => bind(number, { source: source as Binding["source"] })}
				/>
				{#if binding.source === "text"}
					<TextField
						label="Texto"
						value={binding.text}
						onValueChange={(text) => bind(number, { text })}
						error={problems.bindings?.[number]}
						autocomplete="off"
					/>
				{/if}
			</div>
		{/each}

		{#if draft.body.trim()}
			<MessagePreview body={draft.body} params={paramsOf(draft)} />
		{/if}

		<Select
			label="Idioma"
			options={languages}
			value={draft.language}
			onValueChange={(language) => (draft.language = language ?? "es")}
		/>

		{#if refusal}<p class="refusal" role="alert">{refusal}</p>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Enviar a revisión</Button>
	{/snippet}
</Dialog>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	.hint {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	.body {
		display: grid;
		gap: var(--space-2);
		justify-items: start;
	}

	.body > :global(:first-child) {
		width: 100%;
	}

	.binding {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
		gap: var(--space-3);
		align-items: start;
	}

	.refusal {
		color: var(--danger);
		font-size: var(--text-sm);
	}
</style>
