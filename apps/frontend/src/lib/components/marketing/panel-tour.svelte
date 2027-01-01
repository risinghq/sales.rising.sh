<script lang="ts">
const views = [
  {
    name: "pedidos",
    alt: "La página Pedidos del panel: cada pedido con su cliente, su estado y su pago.",
    title: "Pedidos",
    text: "Qué falta confirmar, cobrar y despachar, en una sola lista.",
  },
  {
    name: "catalogo",
    alt: "La página Catálogo del panel: cada producto con su foto, su categoría, su marca y su estado.",
    title: "Catálogo",
    text: "Cambias un precio o el stock y el asistente responde con el dato nuevo.",
  },
];
</script>

<!-- The panel's pages at their real size, cut by the frame when it is narrower. -->
<div class="tour">
	{#each views as { name, alt, title, text } (name)}
		<figure data-bare>
			<figcaption><h3>{title}</h3><p>{text}</p></figcaption>
			<div class="frame">
				<img src="/landing/panel-{name}.webp" {alt} width="2560" height="1280" loading="lazy" decoding="async" />
			</div>
		</figure>
	{/each}
</div>

<style>
	.tour {
		display: grid;
		gap: var(--space-6);
	}

	figure {
		display: grid;
		gap: var(--space-8);
		margin: 0;
		padding: var(--space-6) 0 0 var(--space-6);
		overflow: hidden;
		border-radius: var(--radius-lg);
		background: var(--shell-ground);
	}

	/* The picture runs to the edge; the words do not. */
	figcaption {
		padding-inline-end: var(--space-6);
	}

	h3 {
		font-size: var(--text-xl);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	p {
		max-width: 36ch;
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	.frame {
		height: clamp(18rem, 36vw, 28rem);
		overflow: hidden;
		border-start-start-radius: var(--radius-lg);
		box-shadow:
			0 0 0 1px var(--border-strong),
			0 12px 32px rgb(0 0 0 / 8%);
	}

	img {
		display: block;
		width: 70rem;
		max-width: none;
		height: auto;
	}

	/* A narrow frame starts after the panel's menu, where the content is. */
	@media (max-width: 45rem) {
		img {
			margin-inline-start: -13.5rem;
		}
	}

	@media (min-width: 60rem) {
		figure {
			grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
			gap: var(--space-10);
			padding: var(--space-10) 0 0 var(--space-10);
		}

		figcaption {
			padding-inline-end: 0;
		}
	}
</style>
