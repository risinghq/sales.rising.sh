<script lang="ts">
const steps = [
  {
    title: "Carga tu catálogo",
    text: "Sube un Excel o CSV. Te preguntamos qué vendes y armamos los formularios de tus productos.",
  },
  {
    title: "Prueba al asistente",
    text: "Escríbele como si fueras un cliente. Corrige cómo responde y publica cuando te guste.",
  },
  {
    title: "Conecta tu WhatsApp",
    text: "Tus clientes escriben a tu número de siempre. El asistente responde y tú ves cada chat.",
  },
];
</script>

<ol>
	{#each steps as { title, text }, i (title)}
		<li>
			<span aria-hidden="true">{i + 1}</span>
			<div><h3>{title}</h3><p>{text}</p></div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--space-8) var(--space-10);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		gap: var(--space-5);
	}

	span {
		color: light-dark(#d95a08, #ff8a2b);
		font-family: var(--font-display);
		font-size: 6rem;
		font-weight: 800;
		line-height: 0.75;
	}

	h3 {
		font-size: var(--text-lg);
		font-weight: 600;
	}

	p {
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		text-wrap: pretty;
	}
</style>
