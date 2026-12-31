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
			<h3>{title}</h3>
			<p>{text}</p>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--space-10) var(--space-8);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding-block-start: var(--space-4);
		border-block-start: 1px solid var(--border-strong);
	}

	span {
		color: var(--fg-muted);
		font-variant-numeric: tabular-nums;
	}

	h3 {
		margin-block-start: var(--space-8);
		font-size: var(--text-xl);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	p {
		max-width: 44ch;
		margin-block-start: var(--space-2);
		color: var(--fg-muted);
		text-wrap: pretty;
	}
</style>
