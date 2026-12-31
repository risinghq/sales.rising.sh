<script lang="ts">
import { Copy, Heading, Lead, Section } from "@risinghq/ui/svelte/section";
import Contact from "#lib/components/marketing/contact.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import Site from "#lib/components/marketing/site.svelte";
import { GUIDE_GROUPS, guidePath } from "#lib/help/guides.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<PageHead
	title="Ayuda"
	description="Guías cortas para conectar tu WhatsApp, cargar tu catálogo y vender con VendeYa."
	path="/ayuda"
/>

<Site user={data.user}>
	<Section>
		<Copy>
			<Heading level={1}>¿Qué quieres hacer?</Heading>
			<Lead>Guías cortas, con las pantallas que vas a ver. Si no está aquí, escríbenos por <Contact />.</Lead>
		</Copy>

		<div class="groups">
			{#each GUIDE_GROUPS as { title, guides } (title)}
				<section aria-label={title}>
					<h2>{title}</h2>
					<ul>
						{#each guides as guide (guide.slug)}
							<li>
								<a href={guidePath(guide)}>{guide.title}</a>
								<p>{guide.lead}</p>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</Section>
</Site>

<style>
	.groups {
		display: grid;
		gap: var(--space-16);
		margin-block-start: var(--space-16);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		gap: var(--space-5) var(--space-10);
		padding-block-start: var(--space-5);
		border-block-start: 2px solid var(--fg);
	}

	h2 {
		font-size: 2.25rem;
		line-height: 1;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		padding-block: var(--space-4);
		border-block-start: 1px solid var(--border);
	}

	li:first-child {
		padding-block-start: 0;
		border: 0;
	}

	a {
		color: var(--fg);
		font-size: var(--text-lg);
		font-weight: 600;
		text-decoration: none;
	}

	/* The whole row opens the guide. */
	a::after {
		position: absolute;
		inset: 0;
		content: "";
	}

	li:hover a {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	p {
		margin-block-start: var(--space-1);
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	@media (max-width: 48rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
