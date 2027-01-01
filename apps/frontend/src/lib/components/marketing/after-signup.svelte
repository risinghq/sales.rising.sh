<script lang="ts">
const steps = [
  {
    name: "Cargas tu catálogo",
    detail: "Sube tu Excel o escribe tus primeros productos.",
  },
  {
    name: "Hablas con tu asistente",
    detail: "Le escribes como cliente y corriges lo que quieras.",
  },
  {
    name: "Conectas tu WhatsApp",
    detail:
      "Desde ahí contesta a tus clientes. Puedes pausarlo cuando quieras.",
  },
];
</script>

<!-- What the account is for, beside the form that creates it. -->
<div class="after">
	<img src="/landing/photos/hero.webp" alt="" />

	<div class="words">
		<h2>Con tu cuenta creada</h2>
		<ol>
			{#each steps as { name, detail } (name)}
				<li><strong>{name}</strong><span>{detail}</span></li>
			{/each}
		</ol>
	</div>
</div>

<style>
	.after {
		display: grid;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: #161618;
		color: #fff;
	}

	img {
		display: none;
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
		object-position: 50% 30%;
	}

	.words {
		padding: var(--space-6);
	}

	h2 {
		max-width: 22ch;
		font-size: var(--text-xl);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.25;
		text-wrap: balance;
	}

	ol {
		display: grid;
		gap: var(--space-4);
		margin: var(--space-6) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		gap: var(--space-1);
		padding-block-start: var(--space-4);
		border-block-start: 1px solid #3b3b40;
	}

	strong {
		font-weight: 500;
	}

	span {
		color: #c9c9ce;
		text-wrap: pretty;
	}

	@media (min-width: 60rem) {
		.after {
			grid-template-rows: minmax(0, 1fr) auto;
			height: 100%;
		}

		img {
			display: block;
		}

		.words {
			padding: var(--space-8);
		}
	}
</style>
