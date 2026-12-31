<script lang="ts">
import { Copy, Heading, Pair, Section } from "@risinghq/ui/svelte/section";
import {
  FREE_REPLIES,
  META_RATES_URL,
  PROMOTION_RATE,
  REPLY_RATE,
  replyCost,
} from "#lib/utils/meta-rates.js";

const EXAMPLES = [1000, 2000, 5000];

const whole = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
const soles = (amount: number, decimals = 2) =>
  `S/\u00a0${amount.toFixed(decimals)}`;
</script>

<!-- What a shop pays to others, so the plan's price is never the surprise. -->
<Section>
	<Pair style="align-items: start">
		<Copy>
			<Heading level={2} size="item">Lo que pagas aparte del plan</Heading>
			<p>
				<strong>WhatsApp lo cobra Meta.</strong> Cada número tiene
				{whole.format(FREE_REPLIES)} respuestas gratis al mes. Desde la siguiente,
				cada una cuesta {soles(REPLY_RATE, 4)}. Un mensaje de campaña cuesta
				{soles(PROMOTION_RATE, 4)}. Los mensajes que te escriben no se cobran.
			</p>
			<p>
				<strong>El modelo lo cobra OpenAI.</strong> Cada tienda conecta su propia
				clave y paga solo lo que usa. VendeYa no suma nada a ninguno de los dos.
			</p>
		</Copy>

		<table>
			<caption>Cuánto cobra Meta por las respuestas de un número</caption>
			<thead>
				<tr><th scope="col">Respuestas al mes</th><th scope="col">Pagas a Meta</th></tr>
			</thead>
			<tbody>
				{#each EXAMPLES as replies (replies)}
					<tr><td>{whole.format(replies)}</td><td>{soles(replyCost(replies))}</td></tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<td colspan="2">
						Tarifa de Meta para Perú desde el 1 de octubre de 2026, sin impuestos.
						<a href={META_RATES_URL} target="_blank" rel="noopener noreferrer"
							>Ver las tarifas de Meta</a
						>
					</td>
				</tr>
			</tfoot>
		</table>
	</Pair>
</Section>

<style>
	p {
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	strong {
		color: var(--fg);
		font-weight: 600;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	caption {
		padding-block-end: var(--space-3);
		font-weight: 600;
		text-align: start;
	}

	th,
	td {
		padding-block: var(--space-3);
		border-block-start: 1px solid var(--border);
		text-align: start;
	}

	th {
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-weight: 500;
	}

	:is(th, td):nth-child(2) {
		text-align: end;
	}

	tfoot td {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}

	a {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
