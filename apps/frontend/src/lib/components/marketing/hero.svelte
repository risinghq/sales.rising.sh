<script lang="ts">
import { Actions, Heading, Lead } from "@risinghq/ui/svelte/section";
import { sampleAnswer } from "#lib/marketing/sample-answer.js";
import { SHOP_TYPES } from "#lib/marketing/shop-types.js";
import { formatCents } from "#lib/utils/money.js";
import LiveChat from "./live-chat.svelte";
import StartLinks from "./start-links.svelte";

const shop = SHOP_TYPES[0]!;
const products = shop.rows.map(({ name, priceCents, stock }) => ({
  name,
  price_cents: priceCents,
  stock,
}));

const [polo] = shop.rows;
const [asked, ...others] = shop.questions.map(({ text }) => text);

function fixedAnswer(text: string) {
  const question = shop.questions.find((known) => known.text === text);
  return question ? sampleAnswer(question, shop.rows, null).text : null;
}
</script>

<!-- The promise, and the product itself to try beside it. -->
<div class="hero">
	<div class="words">
		<Heading level={1}>Tu WhatsApp vende aunque tú no contestes</Heading>
		<Lead>
			VendeYa responde en segundos con tus precios y tu stock, toma el pedido y manda
			el link de pago. Tú solo despachas.
		</Lead>
		<Actions><StartLinks /></Actions>
		<p>14 días gratis, sin tarjeta.</p>
	</div>

	<div class="scene">
		<img src="/landing/photos/hero.webp" alt="" width="1248" height="832" fetchpriority="high" />
		<div class="chat">
			<p class="cue">Sigue tú el chat. Contesta de verdad.</p>
			<LiveChat
				shop={shop.shopName}
				{products}
				opening={[
					{ from: "customer", text: asked! },
					{
						from: "assistant",
						text: `Sí, me quedan ${polo!.stock} en M, a S/\u00a0${formatCents(polo!.priceCents)}. ¿Te separo uno?`,
					},
				]}
				photo="/landing/photos/ropa.webp"
				openers={others}
				fallback={fixedAnswer}
			/>
		</div>
	</div>
</div>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-10);
		padding-block: var(--space-10) var(--space-12);
	}

	.words {
		display: grid;
		justify-items: start;
		align-content: center;
		gap: var(--space-5);

		& p {
			color: var(--fg-muted);
			font-size: var(--text-sm);
		}
	}

	.scene {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	img {
		width: 100%;
		height: 16rem;
		border-radius: var(--radius-lg);
		object-fit: cover;
		object-position: 80% 30%;
	}

	.chat {
		margin: -4rem var(--space-3) 0;
		--chat-height: 31rem;
	}

	.cue {
		width: fit-content;
		margin-block-end: var(--space-2);
		padding: var(--space-1) var(--space-3);
		border-radius: 1rem;
		background: #161618;
		color: #fff;
		font-size: var(--text-sm);
		font-weight: 500;
	}

	@media (min-width: 64rem) {
		.hero {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
			gap: var(--space-12);
			padding-block: var(--space-12) var(--space-16);
		}

		.scene {
			position: relative;
			align-items: center;
		}

		img {
			position: absolute;
			inset: 0 0 0 auto;
			width: 84%;
			height: 100%;
			object-position: 88% 50%;
		}

		.chat {
			position: relative;
			width: 21rem;
			margin: var(--space-10) 0;
		}
	}
</style>
