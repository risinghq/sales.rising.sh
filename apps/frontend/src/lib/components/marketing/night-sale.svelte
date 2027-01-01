<script lang="ts">
const moments = [
  {
    time: "11:47 p. m.",
    title: "Rosa escribe",
    text: "“Hola, ¿tienen el polo rojo en M?” Tu tienda cerró hace cuatro horas.",
  },
  {
    time: "11:47 p. m.",
    title: "El asistente contesta",
    text: "Mira tu catálogo: quedan 3 y cuestan S/ 89.90. Le manda la foto y le pregunta si lo quiere.",
  },
  {
    time: "11:50 p. m.",
    title: "Toma el pedido",
    text: "Rosa da su dirección. El asistente suma el envío y separa el polo para que nadie más lo compre.",
  },
  {
    time: "11:52 p. m.",
    title: "Rosa paga con Yape",
    text: "Recibe un link de pago. El pedido queda marcado como pagado sin que revises una captura.",
  },
  {
    time: "8:00 a. m.",
    title: "Abres y ya vendiste",
    text: "El pedido #1011 te espera pagado, con su dirección. Solo falta empacarlo.",
  },
];
</script>

<!-- One sale from the first message to the parcel, while the shop sleeps. -->
<section aria-labelledby="night-sale" data-theme="dark">
	<div class="photo"><img src="/landing/photos/night.webp" alt="" width="1248" height="832" loading="lazy" decoding="async" /></div>
	<div class="ui-page body">
		<h2 id="night-sale">Son las 11:47 de la noche. Alguien quiere comprarte.</h2>
		<ol>
			{#each moments as { time, title, text } (title)}
				<li>
					<time>{time}</time>
					<div><h3>{title}</h3><p>{text}</p></div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	section {
		position: relative;
		overflow: clip;
		background: #0c0b0b;
		color: #fff;
		color-scheme: dark;
	}

	.photo {
		position: relative;
		height: 20rem;

		&::after {
			position: absolute;
			inset: 0;
			background: linear-gradient(to bottom, transparent 55%, #0c0b0b);
			content: "";
		}
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 75% 60%;
	}

	.body {
		position: relative;
		padding-block: var(--space-4) var(--space-16);
	}

	h2 {
		max-width: 15ch;
		font-size: clamp(2.25rem, 5vw, 4rem);
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 1.05;
		text-wrap: balance;
	}

	ol {
		display: grid;
		max-width: 34rem;
		margin: var(--space-12) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		gap: var(--space-1) var(--space-6);
		padding-block: var(--space-5);
		border-block-start: 1px solid rgb(255 255 255 / 18%);
	}

	time {
		color: #b9b9c0;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	h3 {
		font-size: var(--text-xl);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	p {
		margin-block-start: var(--space-1);
		color: #c9c9ce;
		text-wrap: pretty;
	}

	@media (min-width: 40rem) {
		li {
			grid-template-columns: 7rem minmax(0, 1fr);
		}
	}

	@media (min-width: 64rem) {
		.photo {
			position: absolute;
			inset: 0 0 0 30%;
			height: 100%;

			&::after {
				background: linear-gradient(to right, #0c0b0b, transparent 55%);
			}
		}

		.body {
			padding-block: var(--space-24);
		}
	}

	/* Each moment lights up as the reader reaches it. */
	@media (prefers-reduced-motion: no-preference) {
		@supports (animation-timeline: view()) {
			li {
				animation: light-up linear both;
				animation-timeline: view();
				animation-range: entry 20% cover 32%;
			}
		}
	}

	@keyframes light-up {
		from {
			opacity: 0.45;
		}
	}
</style>
