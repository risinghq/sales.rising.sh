<script lang="ts">
import {
  PARAM_FIELDS,
  placeholders,
  TEMPLATE_BODY_MAX,
  TEMPLATE_LANGUAGES,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { SegmentedControl } from "@risinghq/ui/svelte/choice";
import { TextareaField, TextField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { tick } from "svelte";
import { FIELD_LABEL, languageLabel } from "./labels.js";
import MessagePreview from "./message-preview.svelte";
import {
  type Binding,
  bindingOf,
  metaName,
  paramsOf,
  type TemplateDraft,
  type TemplateProblems,
  withPlaceholder,
} from "./template-draft.js";

type Props = { draft: TemplateDraft; problems?: TemplateProblems };

let { draft = $bindable(), problems = {} }: Props = $props();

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

let bodyField = $state<HTMLTextAreaElement>();

const hint = $derived(
  CATEGORIES.find(({ value }) => value === draft.category)?.hint,
);
const numbers = $derived(placeholders(draft.body));
const storedName = $derived(metaName(draft.name));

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
</script>

<div class="fields">
	<TextField
		label="Nombre"
		description={storedName && storedName !== draft.name ? `En Meta: ${storedName}` : undefined}
		bind:value={draft.name}
		error={problems.name}
		autocomplete="off"
		placeholder="Ej. Oferta de verano"
	/>

	<div>
		<SegmentedControl aria-label="Tipo de mensaje" options={CATEGORIES} bind:value={draft.category} />
		<p>{hint}</p>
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
</div>

<style>
	.fields {
		display: grid;
		gap: var(--space-4);
	}

	p {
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
</style>
