<script lang="ts">
import { untrack } from "svelte";
import { missedSales, REPLIES_PER_CHAT } from "#lib/marketing/missed-sales.js";

type Props = {
  /** Where the amount a customer spends starts. */
  ticketSoles?: number;
};

let { ticketSoles = 80 }: Props = $props();

const shop = $state({
  chatsPerDay: 20,
  unansweredOfTen: 3,
  buyersOfTen: 2,
  ticketSoles: untrack(() => ticketSoles),
});

const fields = $derived([
  {
    key: "chatsPerDay",
    label: "Chats que recibes al día",
    min: 5,
    max: 130,
    step: 5,
  },
  {
    key: "unansweredOfTen",
    label: "De cada 10, cuántos contestas tarde o nunca",
    min: 1,
    max: 9,
    step: 1,
  },
  {
    key: "buyersOfTen",
    label: "De cada 10 que sí contestas, cuántos compran",
    min: 1,
    max: 9,
    step: 1,
  },
  {
    key: "ticketSoles",
    label: "Lo que gasta un cliente, en soles",
    min: 10,
    max: ticketSoles * 8,
    step: 10,
  },
] as const);

const whole = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
const missed = $derived(missedSales(shop));
</script>

<!-- The visitor's own numbers, so the amount is theirs and not our promise. -->
<section aria-labelledby="missed-sales" data-theme="dark">
	<div class="ui-page">
		<h2 id="missed-sales">¿Cuánto se te va por no contestar?</h2>

		<div class="columns">
			<form onsubmit={(event) => event.preventDefault()}>
				{#each fields as { key, label, ...range } (key)}
					<label>
						<span>{label}</span>
						<output>{shop[key]}</output>
						<input type="range" {...range} bind:value={shop[key]} />
					</label>
				{/each}
			</form>

			<div class="result" aria-live="polite">
				<p class="amount">S/&nbsp;{whole.format(missed.soles)}</p>
				<p class="meaning">al mes, en {whole.format(missed.orders)} pedidos que hoy no tomas.</p>
				<p class="plan">
					El plan {missed.plan.name} cuesta S/&nbsp;{missed.plan.soles} más IGV. Lo cubres con la
					venta de {missed.ordersToPay === 1 ? "1 pedido" : `${missed.ordersToPay} pedidos`}.
				</p>
			</div>
		</div>

		<p class="note">
			Son tus números, no una promesa: supone que los chats sin contestar comprarían
			igual que los demás. El plan sale de contar {REPLIES_PER_CHAT} respuestas por chat.
		</p>
	</div>
</section>

<style>
	section {
		background: #161618;
		color: #fff;
		color-scheme: dark;
	}

	.ui-page {
		padding-block: 5rem;
	}

	h2 {
		max-width: 18ch;
		font-size: var(--heading-section-size);
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 1.08;
	}

	.columns {
		display: grid;
		gap: var(--space-12);
		margin-block: var(--space-12);
	}

	form {
		display: grid;
		align-content: start;
		gap: var(--space-6);
	}

	label {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: var(--space-1) var(--space-4);
		color: #c9c9ce;
	}

	output {
		color: #fff;
		font-size: var(--text-xl);
		font-variant-numeric: tabular-nums;
		font-weight: 500;
		line-height: 1;
	}

	input {
		grid-column: 1 / -1;
		width: 100%;
		height: 2.25rem;
		margin: 0;
		accent-color: #fff;
		cursor: grab;

		&:active {
			cursor: grabbing;
		}

		&:focus-visible {
			outline: 2px solid var(--focus);
			outline-offset: 2px;
		}
	}

	.amount {
		font-size: clamp(3.75rem, 11vw, 8.5rem);
		font-variant-numeric: tabular-nums;
		font-weight: 500;
		letter-spacing: -0.055em;
		line-height: 0.95;
		white-space: nowrap;
	}

	.meaning {
		margin-block-start: var(--space-4);
		font-size: var(--text-xl);
	}

	.plan {
		max-width: 40ch;
		margin-block-start: var(--space-8);
		padding-block-start: var(--space-5);
		border-block-start: 1px solid #3b3b40;
		color: #c9c9ce;
		text-wrap: pretty;
	}

	.note {
		max-width: 70ch;
		color: #a5a5ad;
		font-size: var(--text-sm);
	}

	@media (min-width: 60rem) {
		.columns {
			grid-template-columns: minmax(0, 24rem) minmax(0, 1fr);
			align-items: center;
			gap: 5rem;
		}
	}
</style>
