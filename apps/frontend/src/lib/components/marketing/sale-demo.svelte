<script lang="ts">
import { Phone } from "@risinghq/ui/svelte/phone";
import ChatBubble from "./chat-bubble.svelte";
import ChatScreen from "./chat-screen.svelte";

const VOICE_BARS = [5, 9, 14, 8, 12, 16, 10, 6, 13, 15, 9, 11, 7, 12, 8, 5];
</script>

<!-- One sale from both sides: the shop's panel at its real size, and the
     customer's phone in front of it. Every line is something the assistant
     really sends. `step` is the moment a message arrives. -->
<figure data-bare>
	<div class="panel">
		<img
			src="/landing/panel-conversacion.webp"
			alt="La conversación en el panel de VendeYa: el asistente separa el pedido, envía el link de pago y avisa que recibió el dinero."
			width="2560"
			height="1600"
			fetchpriority="high"
		/>
	</div>

	<div class="phone">
		<Phone time="8:49">
			<ChatScreen shop="Tienda Aurora">
				<ChatBubble from="customer">
					<img class="photo" src="/landing/polo.svg" alt="Foto de un polo rojo" width="96" height="96" />
					¿Tienen este en M?
				</ChatBubble>
				<ChatBubble from="assistant" step={1}>
					¡Hola, Rosa! Sí, es el Polo piqué rojo. En talla M cuesta S/&nbsp;89.90 y
					hay stock. ¿Te lo envío?
				</ChatBubble>
				<ChatBubble from="customer" step={2}>
					<span class="ui-visually-hidden">Nota de voz: Sí, a Jirón Unión 1210, Cercado.</span>
					<span class="voice" aria-hidden="true">
						<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>
						<span class="bars">
							{#each VOICE_BARS as height, index (index)}<i style:height="{height}px"></i>{/each}
						</span>
						<span>0:04</span>
					</span>
				</ChatBubble>
				<ChatBubble from="assistant" step={3}>
					¡Listo! Tu pedido es el #1011. Son S/&nbsp;97.90 con el envío. Paga aquí
					con Yape, Plin o tarjeta:
					<span class="link">pay.taypi.pe/c/kR82mP</span>
				</ChatBubble>
				<ChatBubble from="assistant" step={4}>
					¡Gracias! Recibimos tu pago de S/&nbsp;97.90. El pedido #1011 está pagado.
				</ChatBubble>
			</ChatScreen>
		</Phone>
	</div>

	<figcaption>Lo que ve tu cliente y lo que ves tú. Ejemplo con una tienda de muestra.</figcaption>
</figure>

<style>
	figure {
		position: relative;
		margin: 0;
	}

	.panel {
		display: none;
	}

	.phone {
		--phone-width: 100%;
		--phone-ratio: 390 / 800;
		--phone-bg: #efeae2;

		width: min(100%, 19rem);
		margin-inline: auto;
		color-scheme: light;
	}

	.photo {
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

	figcaption {
		margin-block-start: var(--space-6);
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-align: center;
	}

	/* The phone covers the panel's right edge, where the chat has its margin. */
	@media (min-width: 60rem) {
		.panel {
			display: block;
			margin-inline-end: 6rem;
			overflow: hidden;
			border-radius: var(--radius-lg);
			box-shadow:
				0 0 0 1px var(--border-strong),
				0 24px 60px -20px rgb(0 0 0 / 18%);

			& img {
				display: block;
				width: 100%;
				height: auto;
			}
		}

		.phone {
			position: absolute;
			inset-block-end: 2rem;
			inset-inline-end: 0;
			width: 17rem;
		}
	}
</style>
