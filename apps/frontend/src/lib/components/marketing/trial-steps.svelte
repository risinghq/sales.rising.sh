<!-- When the visitor pays, and what happens if they do not. -->
<ol>
	<li><strong>Hoy</strong><span>Creas tu cuenta. No pedimos tarjeta.</span></li>
	<li><strong>14 días</strong><span>Vendes con todas las funciones del plan que elijas.</span></li>
	<li><strong>Después</strong><span>Si te sirvió, pagas el primer mes. Si no, no pagas nada.</span></li>
</ol>

<style>
	ol {
		display: grid;
		gap: var(--space-6);
		margin: var(--space-10) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		align-content: start;
		gap: var(--space-1);
		padding-inline-start: var(--space-4);
		border-inline-start: 2px solid var(--fg);
	}

	strong {
		font-weight: 600;
	}

	span {
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	@media (min-width: 48rem) {
		ol {
			grid-template-columns: 1fr 2fr 1fr;
		}

		li {
			padding: var(--space-4) 0 0;
			border-inline-start: 0;
			border-block-start: 2px solid var(--fg);
		}
	}
</style>
