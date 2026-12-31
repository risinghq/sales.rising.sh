<script lang="ts">
import type { MessageAttachment } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { attachmentWords } from "#lib/utils/conversation.js";
import { formatFileSize } from "#lib/utils/formatters.js";

type Props = {
  attachment: MessageAttachment;
  /** Where its file is read. */
  src: string;
  /** The message's text: the kind in brackets, then a caption or a transcript. */
  content: string;
};

let { attachment, src, content }: Props = $props();

const FAILURES = {
  image: "No pudimos abrir la foto.",
  audio: "No pudimos abrir la nota de voz.",
  video: "No pudimos abrir el video.",
};

let hasFailed = $state(false);
const words = $derived(attachmentWords(content));
</script>

{#if attachment.kind === "document"}
	<a class="document" href={src} download={attachment.file_name ?? ""}>
		<strong>{attachment.file_name ?? "Documento"}</strong>
		<small>
			{attachment.byte_size ? `${formatFileSize(attachment.byte_size)} · ` : ""}Descargar
		</small>
	</a>
{:else if hasFailed}
	<div class="failed">
		<p>{FAILURES[attachment.kind]} WhatsApp guarda los archivos 7 días.</p>
		<Button size="sm" onclick={() => (hasFailed = false)}>Reintentar</Button>
	</div>
{:else if attachment.kind === "image"}
	<a class="photo" href={src} target="_blank" rel="noopener" aria-label="Ver la foto en grande">
		<img {src} alt={words || "Foto del cliente"} loading="lazy" onerror={() => (hasFailed = true)} />
	</a>
{:else if attachment.kind === "audio"}
	<audio {src} controls preload="metadata" aria-label="Nota de voz" onerror={() => (hasFailed = true)}></audio>
{:else}
	<!-- svelte-ignore a11y_media_has_caption: a customer's video has none -->
	<video {src} controls playsinline preload="metadata" aria-label="Video del cliente" onerror={() => (hasFailed = true)}></video>
{/if}

{#if words}<p class="words">{words}</p>{/if}

<style>
	.photo {
		display: block;
	}

	img,
	video {
		display: block;
		max-width: 100%;
		max-height: 20rem;
		border-radius: var(--radius-sm);
	}

	/* Holds the bubble open until the photo's own size is known. */
	img {
		min-width: 8rem;
		min-height: 6rem;
		object-fit: cover;
	}

	audio {
		display: block;
		width: 18rem;
		max-width: 100%;
	}

	.document {
		display: grid;
		gap: var(--space-1);
		color: inherit;
		overflow-wrap: anywhere;
		text-decoration: none;

		&:hover strong {
			text-decoration: underline;
		}
	}

	small {
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}

	.failed {
		display: grid;
		gap: var(--space-2);
		justify-items: start;
	}

	.words {
		margin-block-start: var(--space-2);
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}
</style>
