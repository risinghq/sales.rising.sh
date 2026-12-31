<script lang="ts">
import type { CommentReplySettings } from "@vendeya/types";
import { untrack } from "svelte";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { TextareaField } from "@risinghq/ui/svelte/field";
import { toast } from "@risinghq/ui/svelte/toast";
import RecordSection from "#lib/components/shared/record-section.svelte";
import { fetchApi } from "#lib/utils/api.js";

let { settings }: { settings: CommentReplySettings } = $props();

/** The API's limit on each reply text. */
const MAX_LENGTH = 1000;

let draft = $state(untrack(() => ({ ...settings })));
let isSaving = $state(false);

async function save(event: SubmitEvent) {
  event.preventDefault();
  if (isSaving) return;

  isSaving = true;
  try {
    draft = await fetchApi<CommentReplySettings>(
      "/api/admin/instagram/comments",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      },
    );
    toast.success("Respuestas guardadas");
  } catch {
    toast.error("No se pudieron guardar las respuestas");
  } finally {
    isSaving = false;
  }
}
</script>

<RecordSection title="Comentarios de Instagram">
	<form onsubmit={save} novalidate>
		<Checkbox bind:checked={draft.enabled}>Responder a quien comenta una publicación</Checkbox>
		{#if draft.enabled}
			<TextareaField
				label="Respuesta pública"
				description="Aparece una vez bajo el comentario. Déjala vacía para no enviarla."
				bind:value={draft.public_text}
				rows={2}
				maxlength={MAX_LENGTH}
			/>
			<TextareaField
				label="Mensaje directo"
				description="Le llega en privado, y ahí sigue el asistente. Déjalo vacío para no enviarlo."
				bind:value={draft.private_text}
				rows={3}
				maxlength={MAX_LENGTH}
			/>
		{/if}
		<div><Button type="submit" pending={isSaving}>Guardar</Button></div>
	</form>
</RecordSection>

<style>
	form {
		display: grid;
		gap: var(--space-4);
		max-width: 32rem;
	}
</style>
