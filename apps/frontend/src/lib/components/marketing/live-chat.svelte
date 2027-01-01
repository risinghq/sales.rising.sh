<script lang="ts">
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import {
  DEMO_LIMITS,
  type DemoMessage,
  type DemoProduct,
  type DemoPromotion,
} from "@vendeya/types";
import { tick } from "svelte";
import Icon from "#lib/components/ui/icon.svelte";
import { askDemo } from "#lib/marketing/ask-demo.js";
import { type DemoSale, paidMessage } from "#lib/marketing/sample-shop.js";
import { formatCents } from "#lib/utils/money.js";
import ChatBubble from "./chat-bubble.svelte";
import ChatScreen from "./chat-screen.svelte";

type Props = {
  shop: string;
  products: DemoProduct[];
  promotion?: DemoPromotion | null;
  /** What is already said when the visitor arrives. */
  opening: DemoMessage[];
  /** A picture of what the shop sells, sent with its first message. */
  photo?: string;
  /** What a customer may ask, each one tap. */
  openers: string[];
  /** What a customer says next, so a sale closes without typing. */
  replies?: string[];
  /** A fixed answer to an opener, for when the live assistant is away. */
  fallback?: (text: string) => string | null;
  /** Null until the visitor writes, so the opening follows the page until then. */
  chat?: DemoMessage[] | null;
  /** What the visitor bought, for the page to show on the shop's side. */
  order?: DemoSale | null;
};

let {
  shop,
  products,
  promotion = null,
  opening,
  photo,
  openers,
  replies = ["Quiero uno, con envío", "A Jirón Unión 1210, Cercado"],
  fallback = () => null,
  chat = $bindable(null),
  order = $bindable(null),
}: Props = $props();

/** WhatsApp marks bold with asterisks; every second part was between two. */
const boldParts = (text: string) => text.split(/\*([^*\n]+)\*/);

let draft = $state("");
let isWaiting = $state(false);
let isAway = $state(false);
let scroller: HTMLDivElement;

const messages = $derived(chat ?? opening);
const photoAt = $derived(
  messages.findIndex(({ from }) => from === "assistant"),
);
const suggestions = $derived(suggest(messages));

function suggest(messages: DemoMessage[]): string[] {
  const said = messages
    .filter(({ from }) => from === "customer")
    .map(({ text }) => text);
  if (said.length === 0) return openers;

  const unsaid = (texts: string[]) =>
    texts.filter((text) => !said.includes(text));
  const next = unsaid(replies).slice(0, 1);
  const isBuying = replies.some((text) => said.includes(text));
  return isBuying ? next : [...new Set([...next, ...unsaid(openers)])];
}

async function add(message: DemoMessage) {
  chat = [...messages, message];
  await scrollToEnd();
}

async function scrollToEnd() {
  await tick();
  scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
}

async function ask(text: string) {
  if (isWaiting || !text.trim()) return;
  draft = "";
  isWaiting = true;
  await add({ from: "customer", text: text.trim() });

  const asked = chat;
  const answer = await askDemo({ shop, products, promotion }, messages);
  if (chat !== asked) return;

  const reply = answer?.reply ?? fallback(text);
  isWaiting = false;
  isAway = answer === null;

  if (reply) await add({ from: "assistant", text: reply });
  if (answer?.order) order = { ...answer.order, isPaid: false };
  await scrollToEnd();
}

/** Stands for the payment page: no money moves. */
async function pay(sale: DemoSale) {
  order = { ...sale, isPaid: true };
  await add({ from: "assistant", text: paidMessage(sale.total_cents) });
}

/** Back to the opening. An answer still on its way is dropped. */
export function restart() {
  chat = null;
  order = null;
  isWaiting = false;
  isAway = false;
}
</script>

<!-- A chat with the real assistant, over the sample catalog on the page. -->
<section class="chat" aria-label="Prueba al asistente de {shop}">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroller" bind:this={scroller} tabindex="0" role="region" aria-label="Chat con {shop}">
		<ChatScreen {shop}>
			{#each messages as { from, text }, i (i)}
				<ChatBubble {from} step={i < opening.length ? i : 0}>{#if photo && i === photoAt}<img src={photo} alt="" width="640" height="640" />{/if}<span class="text">{#each boldParts(text) as part, at (at)}{#if at % 2}<b>{part}</b>{:else}{part}{/if}{/each}</span></ChatBubble>
			{/each}
			{#if isWaiting}
				<ChatBubble from="assistant">
					<span class="ui-visually-hidden">Escribiendo…</span>
					<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>
				</ChatBubble>
			{/if}
			{#if isAway && !isWaiting}
				<li class="away">
					La prueba en vivo está ocupada. <a href="/registro">Crea tu cuenta</a> y
					pruébalo con tu catálogo, o inténtalo en un minuto.
				</li>
			{/if}
		</ChatScreen>
	</div>

	<div class="composer">
		{#if order}
			<div class="done">
				{#if order.isPaid}
					<LinkButton href="/registro" variant="primary">Quiero esto en mi tienda</LinkButton>
				{:else}
					<Button variant="primary" onclick={() => order && pay(order)}>Pagar S/ {formatCents(order.total_cents)} de prueba</Button>
				{/if}
				<Button variant="ghost" onclick={restart}>Otra vez</Button>
			</div>
		{:else}
			{#if suggestions.length > 0 && !isWaiting}
				<div class="suggestions">
					{#each suggestions as text (text)}
						<button type="button" onclick={() => ask(text)}>{text}</button>
					{/each}
				</div>
			{/if}
			<form onsubmit={(event) => { event.preventDefault(); ask(draft); }}>
				<input
					bind:value={draft}
					aria-label="Escribe como si fueras un cliente"
					placeholder="Escribe como un cliente"
					autocomplete="off"
					enterkeyhint="send"
					maxlength={DEMO_LIMITS.textLength}
				/>
				<button type="submit" aria-label="Enviar" disabled={isWaiting || !draft.trim()}>
					<Icon name="send" />
				</button>
			</form>
		{/if}
	</div>
</section>

<style>
	/* A customer's WhatsApp stays light in both themes. */
	.chat {
		display: grid;
		grid-template: minmax(0, 1fr) auto / minmax(0, 1fr);
		height: var(--chat-height, 34rem);
		overflow: hidden;
		border-radius: 1rem;
		background: #efeae2;
		color: #17211c;
		color-scheme: light;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 8%),
			0 24px 60px -12px rgb(0 0 0 / 28%);
	}

	.scroller {
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;

		&:focus-visible {
			outline: 2px solid var(--focus);
			outline-offset: -2px;
		}
	}

	img {
		display: block;
		width: 100%;
		height: 9rem;
		margin-block-end: 0.375rem;
		border-radius: 0.5rem;
		object-fit: cover;
	}

	.text {
		white-space: pre-line;
	}

	.composer {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.5rem;
		padding: 0.625rem;
	}

	.suggestions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.375rem;

		& button {
			min-height: 2.25rem;
			padding: 0.375rem 0.75rem;
			border: 1px solid #0b7a5c;
			border-radius: 1.125rem;
			background: #fff;
			color: #075e46;
			font: inherit;
			font-size: 0.8125rem;
			font-weight: 500;
			text-align: start;
			cursor: pointer;

			&:hover {
				background: #e7f6ef;
			}
		}
	}

	form {
		display: flex;
		gap: 0.5rem;

		& input {
			flex: 1;
			min-width: 0;
			height: 2.75rem;
			padding-inline: 1rem;
			border: 1px solid transparent;
			border-radius: 1.375rem;
			background: #fff;
			color: inherit;
			font: inherit;
			/* Below 16px iOS zooms the page when the field takes focus. */
			font-size: 1rem;

			&::placeholder {
				color: #5b6660;
			}
		}

		& button {
			display: grid;
			flex: none;
			place-items: center;
			width: 2.75rem;
			height: 2.75rem;
			border: 0;
			border-radius: 50%;
			background: #0b7a5c;
			color: #fff;
			cursor: pointer;

			&:disabled {
				background: #c9cfc9;
				color: #4d5751;
				cursor: default;
			}
		}
	}

	button:focus-visible,
	input:focus-visible {
		outline: 2px solid #2247d8;
		outline-offset: 2px;
	}

	.done {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.away {
		align-self: center;
		max-width: 90%;
		padding: 0.5rem 0.75rem;
		border-radius: 0.625rem;
		background: #fff8dc;
		text-align: center;

		& a {
			color: inherit;
			font-weight: 600;
		}
	}

	.typing {
		display: flex;
		gap: 0.25rem;
		padding-block: 0.3125rem;

		& i {
			width: 0.4375rem;
			height: 0.4375rem;
			border-radius: 50%;
			background: #7c8781;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.typing i {
			animation: wait 1.2s ease-in-out infinite;

			&:nth-child(2) {
				animation-delay: 150ms;
			}

			&:nth-child(3) {
				animation-delay: 300ms;
			}
		}
	}

	@keyframes wait {
		0%,
		60%,
		100% {
			opacity: 0.4;
		}

		30% {
			opacity: 1;
			transform: translateY(-0.1875rem);
		}
	}
</style>
