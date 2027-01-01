<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  /** The shop the customer writes to. */
  shop: string;
  /** Chat bubbles, oldest first. */
  children: Snippet;
};

let { shop, children }: Props = $props();
</script>

<!-- The customer's WhatsApp. It stays light, as a picture of a phone would. -->
<div class="chat">
	<header>
		<span class="avatar" aria-hidden="true">{shop.at(0)}</span>
		<span><strong>{shop}</strong><small>Cuenta de empresa</small></span>
	</header>
	<ol aria-live="polite">{@render children()}</ol>
</div>

<style>
	.chat {
		display: flex;
		flex-direction: column;
		min-height: 100%;
		background: #efeae2;
		color: #17211c;
		color-scheme: light;
		font-size: 0.8125rem;
		line-height: 1.35;
	}

	/* Stays in view when the chat is long enough to scroll. */
	header {
		position: sticky;
		z-index: 1;
		inset-block-start: 0;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: calc(var(--phone-top, 0.5rem) + 0.25rem) 1rem 0.625rem;
		background: #fff;

		& > span:last-child {
			display: grid;
		}
	}

	small {
		color: #5b6660;
		font-size: 0.6875rem;
	}

	.avatar {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: #3b3b40;
		color: #fff;
		font-weight: 600;
	}

	ol {
		display: flex;
		flex-direction: column;
		gap: 0.4375rem;
		margin: 0;
		padding: 0.75rem 0.625rem;
		list-style: none;
	}
</style>
