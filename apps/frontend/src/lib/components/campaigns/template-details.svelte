<script lang="ts">
import type { MessageTemplate } from "@vendeya/types";
import { Dialog, DialogClose } from "@risinghq/ui/svelte/dialog";
import { Note } from "@risinghq/ui/svelte/elements";
import Facts from "#lib/components/shared/facts.svelte";
import { formatDate } from "#lib/utils/formatters.js";
import {
  CATEGORY_LABEL,
  languageLabel,
  readableName,
  rejectionText,
  TEMPLATE_STATUS,
} from "./labels.js";
import MessagePreview from "./message-preview.svelte";

type Props = { open: boolean; template: MessageTemplate };

let { open = $bindable(), template }: Props = $props();

const facts = $derived([
  { label: "Estado", value: TEMPLATE_STATUS[template.status].label },
  { label: "Tipo", value: CATEGORY_LABEL[template.category] },
  { label: "Idioma", value: languageLabel(template.language) },
  { label: "Registrada", value: formatDate(template.created_at) },
  { label: "En Meta", value: template.name },
]);
</script>

<Dialog bind:open title={readableName(template.name)}>
	<div class="details">
		{#if template.status === "rejected"}
			<Note tone="danger" title="Meta rechazó el mensaje">
				{rejectionText(template.rejection_reason)} Corrígelo en una plantilla nueva.
			</Note>
		{/if}
		<MessagePreview body={template.body} params={template.params} />
		<Facts {facts} />
	</div>

	{#snippet actions()}<DialogClose>Cerrar</DialogClose>{/snippet}
</Dialog>

<style>
	.details {
		display: grid;
		gap: var(--space-4);
	}
</style>
