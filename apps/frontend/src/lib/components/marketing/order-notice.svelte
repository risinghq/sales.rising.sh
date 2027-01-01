<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  text: string;
  /** When it arrived. */
  time?: string;
  /** More about the order, under the alert. */
  children?: Snippet;
};

let { text, time = "ahora", children }: Props = $props();
</script>

<!-- The alert a new order sends to the shop's phone, drawn as a phone shows it. -->
<article>
	<svg viewBox="0 0 100 100" aria-hidden="true">
		<rect width="100" height="100" rx="22" />
		<path transform="translate(17 17) scale(0.66)" d="M8 30H33L47 62L69 8H94L59 92H36Z" />
	</svg>
	<p class="from"><strong>VendeYa</strong><span>{time}</span></p>
	<p class="text">{text}</p>
	{#if children}<div class="more">{@render children()}</div>{/if}
</article>

<style>
	/* A notification is light in both themes, like the chat it answers. */
	article {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 0.625rem;
		padding: 0.75rem;
		border-radius: 1.125rem;
		background: rgb(250 250 251 / 94%);
		color: #161618;
		color-scheme: light;
		font-size: 0.8125rem;
		line-height: 1.35;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 7%),
			0 10px 28px -8px rgb(0 0 0 / 28%);
	}

	svg {
		grid-row: span 2;
		width: 2.125rem;
		height: 2.125rem;
	}

	rect {
		fill: #161618;
	}

	path {
		fill: #fff;
	}

	.from {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;

		& span {
			color: #5c5c63;
			font-size: 0.75rem;
		}
	}

	strong {
		font-weight: 600;
	}

	.text {
		text-wrap: pretty;
	}

	.more {
		grid-column: 1 / -1;
		margin-block-start: 0.75rem;
		padding-block-start: 0.75rem;
		border-block-start: 1px solid rgb(0 0 0 / 9%);
	}
</style>
