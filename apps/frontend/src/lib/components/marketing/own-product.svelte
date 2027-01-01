<script lang="ts">
import { Input } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { DEMO_LIMITS, parseCents } from "@vendeya/types";
import type { DemoSale } from "#lib/marketing/sample-shop.js";
import { centsInput, formatCents } from "#lib/utils/money.js";
import LiveChat from "./live-chat.svelte";
import ShopAlert from "./shop-alert.svelte";

const SAMPLE = { name: "Torta de chocolate", priceCents: 65_00, stock: 4 };

let name = $state(SAMPLE.name);
let price = $state(centsInput(SAMPLE.priceCents));
let stock = $state<number | null>(SAMPLE.stock);
let order = $state.raw<DemoSale | null>(null);
let chat: LiveChat;

const product = $derived({
  name: name.trim() || SAMPLE.name,
  price_cents: parseCents(price) || SAMPLE.priceCents,
  stock: stock ?? 0,
});
const inSentence = $derived(
  product.name.charAt(0).toLowerCase() + product.name.slice(1),
);
const offer = $derived(
  product.stock > 0
    ? `Hola, te atiende Tu tienda. Tengo ${inSentence} a S/\u00a0${formatCents(product.price_cents)}. ¿Te tomo el pedido?`
    : `Hola, te atiende Tu tienda. Por ahora no me queda ${inSentence}. ¿Buscas algo más?`,
);
</script>

<!-- The visitor's own product, sold in front of them. -->
<div class="own">
	<form onsubmit={(event) => event.preventDefault()}>
		<label class="name">
			¿Qué vendes?
			<Input bind:value={name} oninput={() => chat.restart()} maxlength={DEMO_LIMITS.nameLength} autocomplete="off" />
		</label>
		<label>
			Precio en soles
			<Input bind:value={price} inputmode="decimal" autocomplete="off" />
		</label>
		<div>
			<span aria-hidden="true">Cuántos te quedan</span>
			<NumberField aria-label="Cuántos te quedan" bind:value={stock} min={0} max={DEMO_LIMITS.units} />
		</div>
		<p>
			Deja el stock en 0 y pídele uno. También prueba a regatear: el precio lo pones
			tú.
		</p>
	</form>

	<LiveChat
		bind:this={chat}
		bind:order
		shop="Tu tienda"
		products={[product]}
		opening={[{ from: "assistant", text: offer }]}
		openers={["Quiero uno, con envío", "¿Me haces un descuento?"]}
	/>

	<ShopAlert {order} />
</div>

<style>
	.own {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
		--chat-height: 26rem;
	}

	form {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-content: center;
		gap: var(--space-6) var(--space-4);
	}

	label,
	form div {
		display: grid;
		align-content: start;
		gap: var(--space-2);
		font-weight: 500;
	}

	.name,
	p {
		grid-column: 1 / -1;
	}

	.name :global(input) {
		height: 3.5rem;
		font-size: var(--text-xl);
	}

	p {
		max-width: 44ch;
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	/* A price and a stepper do not fit side by side on the narrowest phones. */
	@media (max-width: 22rem) {
		form {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (min-width: 56rem) {
		.own {
			grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
			align-content: center;
			gap: var(--space-6) var(--space-16);

			& > :global(.chat) {
				grid-row: 1 / span 2;
				grid-column: 2;
			}
		}
	}
</style>
