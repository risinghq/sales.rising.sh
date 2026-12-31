<script lang="ts">
import type {
  MessageAttachment as Attachment,
  StoredMessageType,
} from "@vendeya/types";
import type { Snippet } from "svelte";
import { formatClock } from "#lib/utils/formatters.js";
import MessageAttachment from "./message-attachment.svelte";

type Props = {
  direction: "inbound" | "outbound";
  type: StoredMessageType;
  content: string;
  status?: string;
  createdAt: number;
  attachment?: Attachment;
  /** Where the attachment's file is read. */
  fileSrc?: string;
  actions?: Snippet;
  currentUserSide?: "inbound" | "outbound";
};

let {
  direction,
  type,
  content,
  status,
  createdAt,
  attachment,
  fileSrc,
  actions,
  currentUserSide = "outbound",
}: Props = $props();

// `received` and `sent` are the normal case and show nothing.
const EXCEPTIONS: Record<string, string> = {
  queued: "En cola",
  failed: "No enviado",
  cancelled: "Cancelado",
};
const exception = $derived(status ? EXCEPTIONS[status] : undefined);
</script>

<article class={{ own: direction === currentUserSide }}>
	{#if actions}<div class="actions">{@render actions()}</div>{/if}
	{#if attachment && fileSrc}
		<MessageAttachment {attachment} src={fileSrc} {content} />
	{:else if type === "image"}
		<img src="/media/{content}" alt="Imagen" />
	{:else}
		<p>{content}</p>
	{/if}
	<footer class={{ failed: status === "failed" }}>
		{exception ? `${exception} · ` : ""}{formatClock(createdAt)}
	</footer>
</article>

<style>
	article {
		position: relative;
		align-self: flex-start;
		max-width: min(36rem, 85%);
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-card);
		background: var(--surface-sunken);
		font-size: var(--text-base);

		&.own {
			align-self: flex-end;
			background: var(--accent-soft);
		}
	}

	p {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}

	img {
		max-width: 100%;
		height: auto;
		border-radius: var(--radius-sm);
	}

	footer {
		margin-block-start: var(--space-1);
		color: var(--fg-muted);
		font-size: var(--text-xs);
		text-align: end;

		&.failed {
			color: var(--danger);
		}
	}

	.actions {
		position: absolute;
		inset-block-start: calc(-1 * var(--space-3));
		inset-inline-end: calc(-1 * var(--space-3));
		opacity: 0;

		article:is(:hover, :focus-within) > & {
			opacity: 1;
		}

		@media (pointer: coarse) {
			opacity: 1;
		}
	}
</style>
