<script lang="ts">
import { Actions, Heading, Lead } from "@risinghq/ui/svelte/section";
import type { DemoMessage } from "@vendeya/types";
import { sampleAnswer } from "#lib/marketing/sample-answer.js";
import {
  type DemoSale,
  SAMPLE_OPENING,
  SAMPLE_SHOP,
} from "#lib/marketing/sample-shop.js";
import LiveChat from "./live-chat.svelte";
import OwnerPhone from "./owner-phone.svelte";
import StartLinks from "./start-links.svelte";

type Props = {
  /** The visitor's chat and order, which the panel further down shows too. */
  chat: DemoMessage[] | null;
  order: DemoSale | null;
};

let { chat = $bindable(), order = $bindable() }: Props = $props();

const { shopName, rows, questions } = SAMPLE_SHOP;
const products = rows.map(({ name, priceCents, stock }) => ({
  name,
  price_cents: priceCents,
  stock,
}));

function fixedAnswer(text: string) {
  const question = questions.find((known) => known.text === text);
  return question ? sampleAnswer(question, rows, null).text : null;
}
</script>

<!-- The promise, and both sides of a sale to try beside it. -->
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

	<div class="sides">
		<div class="customer">
			<p class="cue"><strong>Haz de cliente.</strong> Contesta de verdad.</p>
			<LiveChat
				bind:chat
				bind:order
				shop={shopName}
				{products}
				opening={SAMPLE_OPENING}
				photo="/landing/photos/ropa.webp"
				openers={questions.slice(1).map(({ text }) => text)}
				fallback={fixedAnswer}
			/>
		</div>
		<div class="owner">
			<p class="cue"><strong>Tu celular.</strong> Aquí te avisa.</p>
			<div class="phone"><OwnerPhone {order} /></div>
		</div>
	</div>
</div>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-10);
		padding-block-start: var(--space-10);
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

	.sides {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
	}

	.customer {
		--chat-height: 31rem;
	}

	.cue {
		margin-block-end: var(--space-3);
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	strong {
		color: var(--fg);
		font-weight: 500;
	}

	.owner .cue {
		text-align: center;
	}

	/* On a phone the owner's one rises from the edge of the section. */
	.phone {
		width: 17rem;
		height: 25rem;
		margin-inline: auto;
		overflow: hidden;
	}

	@media (min-width: 44rem) {
		.hero {
			padding-block-end: var(--space-12);
		}

		.sides {
			grid-template-columns: 21rem 16rem;
			justify-content: center;
			align-items: center;
			gap: var(--space-8);
		}

		.owner .cue {
			text-align: start;
		}

		.phone {
			width: auto;
			height: auto;
			overflow: visible;
		}
	}

	@media (min-width: 75rem) {
		.hero {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: var(--space-12);
			padding-block: var(--space-12) var(--space-16);
		}
	}
</style>
