<script lang="ts">
import { Avatar } from "@risinghq/ui/svelte/avatar";
import { Status } from "@risinghq/ui/svelte/elements";
import Ability from "./ability.svelte";
import VoiceNote from "./voice-note.svelte";

const asked = [
  { text: "Polo piqué negro en talla S", times: 7 },
  { text: "Short de baño", times: 4 },
  { text: "Casaca denim en talla XL", times: 3 },
];
</script>

<!-- What a good seller does, each shown with a piece of the product. -->
<ul>
	<Ability
		wide
		title="Mira las fotos que le mandan"
		text="El cliente envía una captura y pregunta si la tienes. El asistente busca algo igual en tu catálogo y avisa cuando no está seguro."
	>
		<div class="match">
			<img src="/landing/photos/ropa.webp" alt="" width="800" height="800" loading="lazy" decoding="async" />
			<span class="line"></span>
			<div class="card">
				<img src="/landing/photos/ropa.webp" alt="" width="800" height="800" loading="lazy" decoding="async" />
				<span><strong>Polo piqué rojo</strong><small>Talla M · 3 disponibles</small></span>
				<b>S/&nbsp;89.90</b>
			</div>
		</div>
	</Ability>

	<Ability
		title="Escucha las notas de voz"
		text="Responde al momento y deja la transcripción en el chat, para que nadie tenga que oírlas."
	>
		<div class="card stack">
			<VoiceNote />
			<small>“Sí, a Jirón Unión 1210, Cercado”</small>
		</div>
	</Ability>

	<Ability
		title="Sabe cuándo llamarte"
		text="Un reclamo o un pedido raro pasa a tu equipo con el motivo. Respondes tú y se lo devuelves después."
	>
		<div class="card">
			<Avatar name="Diego Salas" />
			<span><strong>Diego Salas</strong><small>Reclamo por un pedido dañado</small></span>
			<Status tone="warning">Por atender</Status>
		</div>
	</Ability>

	<Ability
		wide
		title="Anota lo que te piden y no tienes"
		text="Cada producto agotado o que falta en tu catálogo queda en una lista, con cuántas veces lo pidieron. Así sabes qué reponer."
	>
		<ol>
			{#each asked as { text, times } (text)}
				<li><span>{text}</span><small>lo pidieron</small><b>{times}</b></li>
			{/each}
		</ol>
	</Ability>
</ul>

<style>
	/* One bordered sheet whose cells share their rules. */
	ul {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		margin: 0;
		padding: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--border);
		list-style: none;
	}

	@media (min-width: 40rem) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 64rem) {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	strong,
	small {
		display: block;
	}

	strong,
	b {
		font-weight: 600;
	}

	b {
		font-variant-numeric: tabular-nums;
	}

	small {
		color: var(--fg-muted);
		font-size: inherit;
	}

	.card {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-md);
		background: var(--surface-raised);
		box-shadow: var(--shadow-1);

		/* On the narrowest phones what follows the name takes its own line. */
		&:not(.stack) > span:nth-child(2) {
			flex: 1 1 5rem;
			min-width: 0;
		}
	}

	.stack {
		flex-direction: column;
		align-items: stretch;
		gap: var(--space-2);
		padding: var(--space-4);
	}

	img {
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
	}

	.match {
		display: flex;
		align-items: center;

		& > img {
			width: 10rem;
			border-radius: 0.75rem;
			box-shadow: var(--shadow-1);
		}

		& .card {
			flex: 1;
			min-width: 0;
		}

		& .card img {
			width: 2.5rem;
			border-radius: 0.375rem;
		}
	}

	.line {
		flex: 0 1 4rem;
		border-block-start: 2px dashed var(--border-strong);
	}

	ol {
		margin: 0;
		padding: 0;
		border-radius: var(--radius-md);
		background: var(--surface-raised);
		box-shadow: var(--shadow-1);
		list-style: none;

		& li {
			display: flex;
			gap: var(--space-2);
			padding: var(--space-3) var(--space-4);

			& + li {
				border-block-start: 1px solid var(--border);
			}

			& span {
				flex: 1;
				min-width: 0;
			}

			& b {
				min-width: 1.5ch;
				text-align: end;
			}
		}
	}

	@media (max-width: 30rem) {
		.match {
			flex-direction: column;
			align-items: stretch;

			& > img {
				align-self: flex-start;
				width: 8rem;
				margin-block-end: -1rem;
			}
		}

		.line,
		ol small {
			display: none;
		}
	}
</style>
