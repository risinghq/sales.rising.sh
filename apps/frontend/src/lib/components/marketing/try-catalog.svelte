<script lang="ts">
import { describeRule, parseCents } from "@vendeya/types";
import { Button } from "@risinghq/ui/svelte/button";
import { Checkbox } from "@risinghq/ui/svelte/checkbox";
import { Input } from "@risinghq/ui/svelte/field";
import { NumberField } from "@risinghq/ui/svelte/number-field";
import { untrack } from "svelte";
import Icon from "#lib/components/ui/icon.svelte";
import {
  sampleAnswer,
  type SampleQuestion,
  type SampleRow,
} from "#lib/marketing/sample-answer.js";
import type { ShopType } from "#lib/marketing/shop-types.js";
import { centsInput } from "#lib/utils/money.js";
import ChatBubble from "./chat-bubble.svelte";
import ChatScreen from "./chat-screen.svelte";

let { shop }: { shop: ShopType } = $props();

let asked = $state.raw<SampleQuestion>(untrack(() => shop.questions[0]!));
let hasPromotion = $state(true);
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
const answer = $derived(
  sampleAnswer(asked, rows, hasPromotion ? shop.promotion : null),
);
/** Brings the chat to the product being edited, so every change shows. */
function askAbout(row: SampleRow) {
  if (answer.text.includes(row.name)) return;
  asked = shop.questions.find(
    ({ wants }) => "rowId" in wants && wants.rowId === row.id,
  ) ?? {
    text: `¿Tienen ${row.name.charAt(0).toLowerCase()}${row.name.slice(1)}?`,
    wants: { rowId: row.id, units: 1 },
    insteadId: shop.rows.find(({ id }) => id !== row.id)!.id,
  };
}

const promoted = $derived(
  shop.rows.find(({ productId }) => productId === shop.promotion.productId)!,
);
</script>

<!-- The visitor asks as a customer and edits the catalog as the shop. -->
<figure data-bare>
	<section aria-label="Lo que ve tu cliente">
		<div class="questions">
			{#each shop.questions as question (question.text)}
				<Button size="sm" aria-pressed={question === asked} variant={question === asked ? "primary" : "secondary"} onclick={() => { asked = question; }}>
					{question.text}
				</Button>
			{/each}
		</div>
		<div class="screen">
			<ChatScreen shop={shop.shopName}>
				{#key asked}
					<ChatBubble from="customer">{asked.text}</ChatBubble>
				{/key}
				{#key answer.text}
					<ChatBubble from="assistant">{answer.text}</ChatBubble>
				{/key}
			</ChatScreen>
		</div>
		<p class="effect"><Icon name="check" />{answer.effect}</p>
	</section>

	<section aria-label="Tu catálogo" class="catalog">
		<p class="hint"><strong>Cambia tu catálogo</strong> y mira cómo cambia la respuesta.</p>
		<ul>
			{#each shop.rows as row, i (row.id)}
				<li>
					<span class="name">{row.name}</span>
					<label>
						S/ <Input aria-label="Precio de {row.name} en soles" inputmode="decimal" autocomplete="off" bind:value={() => edits[i]!.price, (price) => { edits[i]!.price = price; askAbout(row); }} />
					</label>
					<NumberField aria-label="Stock de {row.name}" bind:value={() => edits[i]!.stock, (stock) => { edits[i]!.stock = stock; askAbout(row); }} min={0} max={99} />
				</li>
			{/each}
		</ul>
		<Checkbox bind:checked={hasPromotion}>
			Promoción {describeRule(shop.promotion.rule)} en {promoted.name.split(" ")[0]!.toLowerCase()}
		</Checkbox>
	</section>

	<figcaption>
		Ejemplo con productos de muestra. En tu tienda, el asistente escribe con sus
		propias palabras y toma los precios, el stock y las promociones de tu catálogo.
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
	}

	.questions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	/* Holds the longest answer, so nothing below moves when it changes. */
	.screen {
		min-height: 13rem;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: #efeae2;
		box-shadow: var(--shadow-1);
	}

	.effect {
		display: flex;
		gap: var(--space-2);
		font-size: var(--text-sm);

		& :global(svg) {
			flex: none;
			margin-block-start: 0.125rem;
			color: var(--success);
		}
	}

	.catalog {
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
		.catalog {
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
