<script lang="ts">
import { Heading, Lead } from "@risinghq/ui/svelte/section";
import GuideDoubts from "#lib/components/help/guide-doubts.svelte";
import GuideMenu from "#lib/components/help/guide-menu.svelte";
import GuideSteps from "#lib/components/help/guide-steps.svelte";
import GuideTurn from "#lib/components/help/guide-turn.svelte";
import Contact from "#lib/components/marketing/contact.svelte";
import PageHead from "#lib/components/marketing/page-head.svelte";
import Site from "#lib/components/marketing/site.svelte";
import { guidePath } from "#lib/help/guides.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const guide = $derived(data.guide);
</script>

<PageHead title={guide.title} description={guide.lead} path={guidePath(guide)} />

<Site user={data.user}>
	<div class="ui-page columns">
		<GuideMenu current={guide.slug} />

		<article>
			<header>
				<a href="/ayuda">Ayuda</a>
				<Heading level={1}>{guide.title}</Heading>
				<Lead>{guide.lead}</Lead>
			</header>

			{#if guide.needs}
				<section aria-labelledby="necesitas">
					<h2 id="necesitas">Antes de empezar</h2>
					<ul>
						{#each guide.needs as need (need)}<li>{need}</li>{/each}
					</ul>
				</section>
			{/if}

			<GuideSteps steps={guide.steps} scenes={data.scenes} />

			{#if guide.doubts}<GuideDoubts doubts={guide.doubts} />{/if}

			<p>¿Sigues con dudas? Escríbenos por <Contact />.</p>

			<GuideTurn previous={data.previous} next={data.next} />
		</article>
	</div>
</Site>

<style>
	.columns {
		--heading-display-size: clamp(2.75rem, 6vw, 4.25rem);
		--heading-display-measure: 16ch;

		display: grid;
		grid-template-columns: 15rem minmax(0, 44rem);
		gap: var(--space-16);
		padding-block: var(--space-16) var(--space-24);
	}

	article {
		display: grid;
		gap: var(--space-12);
		min-width: 0;
	}

	header {
		display: grid;
		gap: var(--space-4);
	}

	header a {
		justify-self: start;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-underline-offset: 0.2em;
	}

	h2 {
		font-family: var(--font-sans);
		font-size: var(--text-base);
		font-weight: 600;
		letter-spacing: 0;
	}

	ul {
		margin: var(--space-2) 0 0;
		padding-inline-start: 1.1em;
		list-style: disc;
		color: var(--fg-muted);
		line-height: 1.75;
	}

	@media (max-width: 60rem) {
		.columns {
			grid-template-columns: minmax(0, 44rem);
			padding-block-start: var(--space-10);
		}
	}
</style>
