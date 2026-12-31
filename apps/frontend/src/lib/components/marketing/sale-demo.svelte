<script lang="ts">
import { Phone } from "@risinghq/ui/svelte/phone";
import Icon from "#lib/components/ui/icon.svelte";

const VOICE_BARS = [5, 9, 14, 8, 12, 16, 10, 6, 13, 15, 9, 11, 7, 12, 8, 5];

const events = [
  { step: 1, text: "Reconoció el polo en la foto" },
  {
    step: 2,
    text: "Entendió la nota de voz: “Sí, a Jirón Unión 1210, Cercado”",
  },
  { step: 3, text: "Creó el pedido y envió el link de pago" },
  { step: 4, text: "Registró el pago de S/ 97.90" },
];
</script>

<!-- One sale as the customer lives it on WhatsApp, beside what the shop gets.
     Every line is something the assistant really sends or does. `--step` is
     the moment a piece arrives, the same on both sides. -->
<figure data-bare>
	<div class="phone">
		<Phone time="8:49">
			<div class="chat">
				<header>
					<span class="avatar" aria-hidden="true">A</span>
					<span><strong>Tienda Aurora</strong><small>Cuenta de empresa</small></span>
				</header>

				<ol>
					<li class="customer">
						<span class="ui-visually-hidden">Clienta:</span>
						<img src="/landing/polo.svg" alt="Foto de un polo rojo" width="96" height="96" />
						¿Tienen este en M?
					</li>
					<li style="--step: 1">
						<span class="ui-visually-hidden">Asistente:</span>
						¡Hola, Rosa! Sí, es el Polo piqué rojo. En talla M cuesta S/&nbsp;89.90 y
						hay stock. ¿Te lo envío?
					</li>
					<li class="customer voice" style="--step: 2">
						<span class="ui-visually-hidden">Clienta, en una nota de voz: Sí, a Jirón Unión 1210, Cercado.</span>
						<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
						<span class="bars" aria-hidden="true">
							{#each VOICE_BARS as height, index (index)}<i style:height="{height}px"></i>{/each}
						</span>
						<span aria-hidden="true">0:04</span>
					</li>
					<li style="--step: 3">
						<span class="ui-visually-hidden">Asistente:</span>
						¡Listo! Tu pedido es el #1011. Son S/&nbsp;97.90 con el envío. Paga aquí
						con Yape, Plin o tarjeta:
						<span class="link">pay.taypi.pe/c/kR82mP</span>
					</li>
					<li style="--step: 4">
						<span class="ui-visually-hidden">Asistente:</span>
						¡Gracias! Recibimos tu pago de S/&nbsp;97.90. El pedido #1011 está pagado.
					</li>
				</ol>
			</div>
		</Phone>
	</div>

	<div class="shop">
		<p class="label">Mientras tanto, en tu panel</p>
		<p class="order"><strong>Pedido #1011</strong><span class="paid">Pagado</span></p>
		<p class="detail">Rosa Huamán · Polo piqué rojo, talla M</p>
		<ul>
			{#each events as event (event.step)}
				<li style="--step: {event.step}"><Icon name="check" />{event.text}</li>
			{/each}
		</ul>
	</div>

	<figcaption>Ejemplo con una tienda de muestra</figcaption>
</figure>

<style>
	figure {
		display: grid;
		grid-template-columns: minmax(0, 19rem) minmax(0, 1fr);
		gap: var(--space-5) var(--space-6);
		align-items: center;
		justify-content: center;
		margin: 0;
	}

	.phone {
		--phone-width: 100%;
		--phone-ratio: 390 / 800;
		--phone-bg: #efeae2;

		color-scheme: light;
	}

	.chat {
		display: flex;
		flex-direction: column;
		min-height: 100%;
		color: #17211c;
		font-size: 0.8125rem;
		line-height: 1.35;
	}

	header {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: calc(var(--phone-top) + 0.25rem) 1rem 0.625rem;
		background: #fff;

		& > span:last-child {
			display: grid;
		}

		& small {
			color: #5b6660;
			font-size: 0.6875rem;
		}
	}

	.avatar {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: #0b7a75;
		color: #fff;
		font-weight: 600;
	}

	ol,
	ul {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	ol {
		gap: 0.4375rem;
		padding: 0.75rem 0.625rem;

		& li {
			align-self: flex-start;
			max-width: 86%;
			padding: 0.4375rem 0.625rem;
			border-radius: 0.75rem;
			border-end-start-radius: 0.1875rem;
			background: #fff;
			box-shadow: 0 1px 1px rgb(20 30 25 / 10%);
		}

		/* The phone is the customer's, so their own messages sit at the end. */
		& .customer {
			align-self: flex-end;
			border-end-start-radius: 0.75rem;
			border-end-end-radius: 0.1875rem;
			background: #d9fdd3;
		}
	}

	img {
		display: block;
		width: 7.5rem;
		height: auto;
		margin: -0.1875rem -0.375rem 0.3125rem;
		border-radius: 0.5rem;
	}

	.voice {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;
	}

	.bars {
		display: flex;
		align-items: center;
		gap: 2px;

		& i {
			width: 2px;
			border-radius: 1px;
			background: #5b7d69;
		}
	}

	.link {
		display: block;
		color: #0b6a9c;
		overflow-wrap: anywhere;
	}

	.shop {
		padding: var(--space-5);
		border-radius: var(--radius-card);
		background: var(--surface-raised);
		box-shadow: var(--shadow-3);
		font-size: var(--text-sm);
	}

	.label,
	.detail,
	figcaption {
		color: var(--fg-muted);
	}

	.order {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		margin-block-start: var(--space-3);
		font-size: var(--text-base);
	}

	.paid {
		--step: 4;

		padding: 0.125rem 0.5rem;
		border-radius: var(--radius-full);
		background: var(--success-soft);
		color: var(--success);
		font-size: var(--text-sm);
		font-weight: 500;
	}

	ul {
		gap: var(--space-3);
		margin-block-start: var(--space-4);
		padding-block-start: var(--space-4);
		border-block-start: 1px solid var(--border);

		& li {
			display: flex;
			gap: var(--space-2);
		}

		& :global(svg) {
			flex: none;
			margin-block-start: 0.125rem;
			color: var(--success);
		}
	}

	figcaption {
		grid-column: 1 / -1;
		font-size: var(--text-sm);
	}

	@media (max-width: 40rem) {
		figure {
			grid-template-columns: minmax(0, 20rem);
		}
	}

	/* Leaves the last message whole on the narrowest phones. */
	@media (max-width: 22rem) {
		img {
			width: 5rem;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		[style*="--step"],
		.paid {
			animation: arrive 320ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
			animation-delay: calc(var(--step) * 1000ms);
		}

		.shop [style*="--step"],
		.paid {
			animation-delay: calc(var(--step) * 1000ms + 250ms);
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(0.5rem);
		}
	}
</style>
