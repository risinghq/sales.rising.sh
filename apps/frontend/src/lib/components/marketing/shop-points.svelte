<script lang="ts">
import type { ShopPoint } from "#lib/marketing/shop-types.js";
import Ability from "./ability.svelte";
import ChatBubble from "./chat-bubble.svelte";

let { points }: { points: ShopPoint[] } = $props();
</script>

<!-- What matters in one trade, each with the bit of chat where it happens. -->
<ul class="points">
	{#each points as { title, text, chat } (title)}
		<Ability {title} {text}>
			<ul class="chat">
				{#each chat as line (line.text)}
					<ChatBubble from={line.from}>
						{#if line.photo}
							<img src={line.photo} alt="" width="800" height="800" loading="lazy" decoding="async" />
						{/if}
						{line.text}
					</ChatBubble>
				{/each}
			</ul>
		</Ability>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* One bordered sheet whose cells share their rules. */
	.points {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--border);
	}

	/* The bubbles are WhatsApp's, light in both themes. */
	.chat {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		color: #161618;
	}

	img {
		display: block;
		width: 9rem;
		height: auto;
		margin-block-end: var(--space-2);
		border-radius: 0.5rem;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}

	@media (min-width: 60rem) {
		.points {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
