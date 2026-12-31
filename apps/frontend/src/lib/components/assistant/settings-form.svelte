<script lang="ts">
import {
  ASSISTANT_TEXT_LIMIT,
  type AssistantModel,
  type AssistantSettings,
  type StockLocation,
} from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { TextareaField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { fetchApi } from "#lib/utils/api.js";
import { formatDateTime } from "#lib/utils/formatters.js";

type Props = {
  settings: AssistantSettings;
  locations: StockLocation[];
  canEdit: boolean;
};

let { settings, locations, canEdit }: Props = $props();

const TEXTS = [
  {
    key: "instructions",
    label: "Indicaciones",
    description:
      "Cómo atiende el asistente: el trato, el tono y lo que debe priorizar o evitar.",
    placeholder:
      "Trata al cliente de usted. Si pregunta por tallas, ofrece la guía de medidas.",
  },
  {
    key: "faq",
    label: "Preguntas frecuentes",
    description:
      "Lo que los clientes preguntan y no está en el catálogo: horarios, tiendas, garantías.",
    placeholder:
      "¿Tienen tienda física? Sí, en Av. Larco 123, de lunes a sábado de 10 a 20 h.",
  },
  {
    key: "policies",
    label: "Políticas",
    description:
      "Cambios, devoluciones, plazos de entrega y lo que el asistente no puede prometer.",
    placeholder:
      "Cambios dentro de los 7 días con la boleta y la prenda sin uso.",
  },
] as const;

const MODELS: { value: AssistantModel; label: string }[] = [
  { value: "gpt-5-mini", label: "Equilibrado (recomendado)" },
  { value: "gpt-5", label: "Más capaz: más lento y más caro" },
  { value: "gpt-5-nano", label: "Más rápido y barato: para preguntas simples" },
];

const NO_LOCATION = "none";

let draft = $state(
  untrack(() => ({
    instructions: settings.instructions,
    faq: settings.faq,
    policies: settings.policies,
    model: settings.model as string | null,
    location: (settings.stock_location_id ?? NO_LOCATION) as string | null,
  })),
);
let isSaving = $state(false);
const boxes: Partial<
  Record<(typeof TEXTS)[number]["key"], HTMLTextAreaElement>
> = {};

const locationOptions = $derived([
  { value: NO_LOCATION, label: "Sin elegir" },
  ...locations.map(({ id, name }) => ({ value: id, label: name })),
]);

const count = (text: string) => text.length.toLocaleString("es-PE");

/** Said while typing, because a pasted text may be far over. */
const tooLong = (text: string) =>
  text.length > ASSISTANT_TEXT_LIMIT
    ? `Tiene ${count(text)} caracteres y caben ${ASSISTANT_TEXT_LIMIT.toLocaleString("es-PE")}. Acórtalo.`
    : undefined;

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  const refused = TEXTS.find(({ key }) => tooLong(draft[key]));
  if (refused) {
    boxes[refused.key]?.focus();
    return;
  }

  const { location, ...fields } = draft;

  isSaving = true;
  try {
    await fetchApi("/api/assistant/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...fields,
        stock_location_id: location === NO_LOCATION ? null : location,
      }),
    });
    await invalidateAll();
    toast.success("Asistente guardado");
  } catch {
    toast.error("No se pudo guardar. Intenta de nuevo.");
  } finally {
    isSaving = false;
  }
}
</script>

<form onsubmit={save} novalidate>
	{#each TEXTS as { key, label, description, placeholder } (key)}
		<TextareaField
			{label}
			{description}
			{placeholder}
			rows={6}
			readonly={!canEdit}
			ref={(box: HTMLTextAreaElement) => {
				boxes[key] = box;
			}}
			bind:value={draft[key]}
			error={tooLong(draft[key])}
		/>
	{/each}

	<div class="choices">
		<Select
			label="Modelo"
			description="Con cuál responde el asistente."
			options={MODELS}
			bind:value={draft.model}
			disabled={!canEdit}
		/>
		{#if locations.length > 1}
			<Select
				label="Vende desde"
				description={draft.location === NO_LOCATION
					? "Mientras no elijas una, el asistente no toma pedidos: los pasa al equipo."
					: "De aquí sale el stock que ofrece."}
				options={locationOptions}
				bind:value={draft.location}
				disabled={!canEdit}
			/>
		{/if}
	</div>

	<footer>
		{#if canEdit}
			<Button type="submit" variant="primary" pending={isSaving}>Guardar</Button>
		{/if}
		{#if settings.updated_at}
			<p>Guardado el {formatDateTime(settings.updated_at)}</p>
		{/if}
	</footer>
</form>

<style>
	form {
		display: grid;
		gap: var(--space-6);
		max-width: 40rem;
	}

	.choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
		gap: var(--space-4);
		align-items: start;
	}

	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-4);
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
