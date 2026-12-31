<script lang="ts">
import {
  ASSISTANT_TEXT_LIMIT,
  type AssistantModel,
  type AssistantSettings,
  type AssistantVersions,
  type StockLocation,
} from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { TextareaField } from "@risinghq/ui/svelte/field";
import { Select } from "@risinghq/ui/svelte/select";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import ConfirmDialog from "#lib/components/shared/confirm-dialog.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { formatDateTime } from "#lib/utils/formatters.js";

type Props = {
  versions: AssistantVersions;
  locations: StockLocation[];
  canEdit: boolean;
  /** Told to the page, whose test chat answers with what is saved. */
  isUnsaved?: boolean;
};

let {
  versions,
  locations,
  canEdit,
  isUnsaved = $bindable(false),
}: Props = $props();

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

const fieldsOf = (settings: AssistantSettings) => ({
  instructions: settings.instructions,
  faq: settings.faq,
  policies: settings.policies,
  model: settings.model as string | null,
  location: (settings.stock_location_id ?? NO_LOCATION) as string | null,
});

const newest = () => versions.draft ?? versions.published;

let form = $state(untrack(() => fieldsOf(newest())));
let busy = $state<"save" | "publish" | null>(null);
const boxes: Partial<
  Record<(typeof TEXTS)[number]["key"], HTMLTextAreaElement>
> = {};

$effect(() => {
  isUnsaved = JSON.stringify(form) !== JSON.stringify(fieldsOf(newest()));
});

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

/** Focuses the first text over the limit and answers whether there is one. */
function refuseTooLong(): boolean {
  const refused = TEXTS.find(({ key }) => tooLong(form[key]));
  if (refused) boxes[refused.key]?.focus();
  return Boolean(refused);
}

function saveDraft() {
  const { location, ...fields } = form;
  return fetchApi<AssistantVersions>("/api/assistant/draft", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...fields,
      stock_location_id: location === NO_LOCATION ? null : location,
    }),
  });
}

async function save() {
  if (busy || refuseTooLong()) return;

  busy = "save";
  try {
    const { draft } = await saveDraft();
    await invalidateAll();
    toast.success(draft ? "Borrador guardado" : "Es igual a lo publicado");
  } catch {
    toast.error("No se pudo guardar. Intenta de nuevo.");
  } finally {
    busy = null;
  }
}

async function publish(event: SubmitEvent) {
  event.preventDefault();
  if (busy || refuseTooLong()) return;

  busy = "publish";
  try {
    const { draft } = await saveDraft();
    if (draft) await publishDraft(draft);
    await invalidateAll();
    toast.success("Publicado. Tus clientes ya reciben esta versión.");
  } catch (error) {
    await explainRefusal(error);
  } finally {
    busy = null;
  }
}

const publishDraft = ({ updated_at }: AssistantSettings) =>
  fetchApi("/api/assistant/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ saved_at: updated_at }),
  });

async function explainRefusal(error: unknown) {
  if (!(error instanceof ApiError && error.status === 409)) {
    toast.error("No se pudo publicar. Intenta de nuevo.");
    return;
  }

  await invalidateAll();
  form = fieldsOf(newest());
  toast.error("Otra persona cambió el borrador. Revísalo y publica de nuevo.");
}

async function discard(): Promise<boolean> {
  try {
    await fetchApi("/api/assistant/draft", { method: "DELETE" });
  } catch {
    toast.error("No se pudo descartar. Intenta de nuevo.");
    return false;
  }

  await invalidateAll();
  form = fieldsOf(newest());
  return true;
}
</script>

<form onsubmit={publish} novalidate>
	<div class="fields">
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
			bind:value={form[key]}
			error={tooLong(form[key])}
		/>
	{/each}

	<div class="choices">
		<Select
			label="Modelo"
			description="Con cuál responde el asistente."
			options={MODELS}
			bind:value={form.model}
			disabled={!canEdit}
		/>
		{#if locations.length > 1}
			<Select
				label="Vende desde"
				description={form.location === NO_LOCATION
					? "Mientras no elijas una, el asistente no toma pedidos: los pasa al equipo."
					: "De aquí sale el stock que ofrece."}
				options={locationOptions}
				bind:value={form.location}
				disabled={!canEdit}
			/>
		{/if}
	</div>
	</div>

	<footer>
		{#if canEdit}
			<div class="actions">
				<Button type="submit" variant="primary" pending={busy === "publish"}>Publicar</Button>
				<Button onclick={save} pending={busy === "save"}>Guardar borrador</Button>
				{#if versions.draft}
					{#if auth.canAccessSimulator}
						<LinkButton href={businessPath("/asistente/probar")}>Probar borrador</LinkButton>
					{/if}
					<ConfirmDialog
						action="Descartar borrador"
						title="¿Descartar el borrador?"
						description="Se pierden sus cambios. Tus clientes siguen con la versión publicada."
						onconfirm={discard}
					/>
				{/if}
			</div>
		{/if}
		{#if versions.draft?.updated_at}
			<p>
				Tus clientes aún no reciben este borrador, guardado el {formatDateTime(versions.draft.updated_at)}
			</p>
		{:else if versions.published.updated_at}
			<p>Publicado el {formatDateTime(versions.published.updated_at)}</p>
		{/if}
	</footer>
</form>

<style>
	form {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-height: 0;
	}

	.fields {
		display: grid;
		flex: 1;
		gap: var(--space-6);
		align-content: start;
		min-height: 0;
		padding: var(--space-6) var(--space-4);
		overflow-y: auto;

		& > * {
			max-width: 44rem;
		}

		& :global(textarea) {
			min-height: 7rem;
			max-height: 24rem;
			field-sizing: content;
		}
	}

	.choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
		gap: var(--space-4);
		align-items: start;
	}

	/* Stays in reach while the texts above scroll. */
	footer {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
