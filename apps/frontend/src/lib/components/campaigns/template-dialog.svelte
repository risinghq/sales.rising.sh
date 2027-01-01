<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { toast } from "@risinghq/ui/svelte/toast";
import { untrack } from "svelte";
import { invalidateAll } from "$app/navigation";
import { ApiError, fetchApi } from "#lib/utils/api.js";
import { refusalOf } from "./labels.js";
import {
  emptyTemplate,
  metaName,
  paramsOf,
  templateProblems,
} from "./template-draft.js";
import TemplateFields from "./template-fields.svelte";

type Props = { open: boolean };

let { open = $bindable() }: Props = $props();

const formId = $props.id();

let draft = $state(emptyTemplate());
let wasSent = $state(false);
let takenName = $state<string>();
let refusal = $state<string>();
let isSaving = $state(false);

const storedName = $derived(metaName(draft.name));

/** Shown from the first attempt on, and gone as soon as each is fixed. */
const problems = $derived.by(() => {
  const found = wasSent ? templateProblems(draft) : {};
  if (!storedName || storedName !== takenName) return found;

  return {
    ...found,
    name: "Ya tienes una plantilla con ese nombre en ese idioma.",
  };
});

$effect.pre(() => {
  if (!open) return;
  untrack(() => {
    draft = emptyTemplate();
    wasSent = false;
    takenName = undefined;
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
		<TemplateFields bind:draft {problems} />

		{#if refusal}<p role="alert">{refusal}</p>{/if}
	</form>

	{#snippet actions()}
		<DialogClose>Cancelar</DialogClose>
		<Button type="submit" form={formId} variant="primary" pending={isSaving}>Enviar a revisión</Button>
	{/snippet}
</Dialog>

<style>
	p {
		margin-block-start: var(--space-4);
		color: var(--danger);
		font-size: var(--text-sm);
	}
</style>
