<script lang="ts">
const views = [
  {
    name: "conversacion",
    height: 1600,
    alt: "Una conversación en el panel de VendeYa: el asistente separa el pedido, envía el link de pago y avisa que recibió el dinero.",
    title: "Conversaciones",
    text: "Fotos, notas de voz y el motivo de cada chat que espera a una persona.",
  },
  {
    name: "pedidos",
    height: 1280,
    alt: "La página Pedidos del panel: cada pedido con su cliente, su estado y su pago.",
    title: "Pedidos",
    text: "Qué falta confirmar, cobrar y despachar.",
  },
  {
    name: "catalogo",
    height: 1280,
    alt: "La página Catálogo del panel: cada producto con su foto, su categoría, su marca y su estado.",
    title: "Catálogo",
    text: "El mismo catálogo alimenta los chats, los pedidos y el stock por almacén.",
  },
];
</script>

<div class="tour">
	{#each views as { name, height, alt, title, text } (name)}
		<figure data-bare>
			<img src="/landing/panel-{name}.webp" {alt} width="2560" {height} loading="lazy" decoding="async" />
			<figcaption><strong>{title}</strong> {text}</figcaption>
		</figure>
	{/each}
</div>

<style>
	.tour {
		display: grid;
		gap: var(--space-10) var(--space-6);
	}

	figure {
		margin: 0;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 0.75rem;
		box-shadow:
			0 0 0 1px var(--border),
			0 24px 48px -24px rgb(35 28 23 / 35%);
	}

	figcaption {
		margin-block-start: var(--space-4);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	strong {
		color: var(--fg);
		font-weight: 600;
	}

	@media (min-width: 48rem) {
		.tour {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		figure:first-child {
			grid-column: 1 / -1;
		}
	}
</style>
