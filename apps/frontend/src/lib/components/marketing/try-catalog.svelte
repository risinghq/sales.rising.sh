<script lang="ts">
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { Input } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { type DemoMessage, describeRule, parseCents } from "@vendeya/types";
import { untrack } from "svelte";
import {
  type SampleQuestion,
  sampleAnswer,
} from "#lib/marketing/sample-answer.js";
import type { DemoSale } from "#lib/marketing/sample-shop.js";
import type { ShopType } from "#lib/marketing/shop-types.js";
import { centsInput } from "#lib/utils/money.js";
import LiveChat from "./live-chat.svelte";
import ShopAlert from "./shop-alert.svelte";

let { shop }: { shop: ShopType } = $props();

let hasPromotion = $state(true);
let order = $state.raw<DemoSale | null>(null);
let edits = $state(
  untrack(() =>
    shop.rows.map(({ priceCents, stock }) => ({
      price: centsInput(priceCents),
      stock: stock as number | null,
    })),
  ),
);

/** A price being typed is not a price yet, so the shop's own one stands. */
const rows = $derived(
  shop.rows.map((row, i) => ({
    ...row,
    priceCents: parseCents(edits[i]!.price) || row.priceCents,
    stock: edits[i]!.stock ?? 0,
  })),
);
const products = $derived(
  rows.map(({ name, priceCents, stock }) => ({
    name,
    price_cents: priceCents,
    stock,
  })),
);

const promotedIndex = $derived(
  shop.rows.findIndex(
    ({ productId }) => productId === shop.promotion.productId,
  ),
);
const promotion = $derived(
  hasPromotion ? { rule: shop.promotion.rule, product: promotedIndex } : null,
);

const answer = (question: SampleQuestion) =>
  sampleAnswer(question, rows, hasPromotion ? shop.promotion : null).text;

/** The first question, answered from the catalog as it is being edited. */
const opening: DemoMessage[] = $derived([
  { from: "customer", text: shop.questions[0]!.text },
  { from: "assistant", text: answer(shop.questions[0]!) },
]);

function fixedAnswer(text: string) {
  const question = shop.questions.find((known) => known.text === text);
  return question ? answer(question) : null;
}
</script>

<!-- The visitor buys as a customer and edits the catalog as the shop. -->
<figure data-bare>
	<LiveChat
		bind:order
		shop={shop.shopName}
		{products}
		{promotion}
		{opening}
		photo="/landing/photos/{shop.slug}.webp"
		openers={shop.questions.map(({ text }) => text)}
		fallback={fixedAnswer}
	/>

	<ShopAlert {order} />

	<section aria-label="Catálogo de {shop.shopName}">
		<p class="hint"><strong>Este es su catálogo.</strong> Cambia un precio o el stock y mira la respuesta.</p>
		<ul>
			{#each shop.rows as row, i (row.id)}
				<li>
					<span class="name">{row.name}</span>
					<label>
						S/ <Input aria-label="Precio de {row.name} en soles" inputmode="decimal" autocomplete="off" bind:value={edits[i]!.price} />
					</label>
					<NumberField aria-label="Stock de {row.name}" bind:value={edits[i]!.stock} min={0} max={99} />
				</li>
			{/each}
		</ul>
		<Checkbox bind:checked={hasPromotion}>
			Promoción {describeRule(shop.promotion.rule)} en {shop.rows[promotedIndex]!.name.split(" ")[0]!.toLowerCase()}
		</Checkbox>
	</section>

	<figcaption>
		La tienda es de muestra y el asistente es el de verdad. No se crea ningún
		pedido ni se cobra nada.
	</figcaption>
</figure>

<style>
	figure {
		display: grid;
		gap: var(--space-4);
		margin: 0;
	}

	section {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
		padding: var(--space-4);
		border-radius: var(--radius-card);
		background: var(--surface-raised);
		box-shadow: var(--shadow-1);
	}

	.hint,
	figcaption,
	label {
		color: var(--fg-muted);
	}

	.hint,
	figcaption {
		font-size: var(--text-sm);
	}

	strong {
		color: var(--fg);
	}

	ul {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		padding-block: var(--space-2);

		& + li {
			border-block-start: 1px solid var(--border);
		}
	}

	.name {
		grid-column: 1 / -1;
		font-size: var(--text-sm);
	}

	label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		max-width: 8rem;
	}

	/* Leaves room for a price in thousands. */
	@media (max-width: 22rem) {
		section {
			padding: var(--space-3);
		}

		li {
			column-gap: var(--space-2);
		}

		label {
			gap: var(--space-1);

			& :global(input) {
				padding-inline: var(--space-2);
			}
		}
	}

	@media (min-width: 40rem) {
		li {
			grid-template-columns: minmax(0, 1fr) 8rem auto;
		}

		.name {
			grid-column: auto;
		}
	}
</style>
