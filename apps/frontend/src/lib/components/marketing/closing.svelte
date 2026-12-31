<script lang="ts">
import { Actions, Copy, Heading, Lead } from "@risinghq/ui/svelte/section";
import Awning from "./awning.svelte";
import Contact from "./contact.svelte";
import StartLinks from "./start-links.svelte";

let { title, prices }: { title: string; prices?: boolean } = $props();
</script>

<!-- The end of a public page: the shop front at night, and the way in. -->
<section aria-label={title} data-theme="dark">
	<Awning />
	<div class="ui-page">
		<Copy align="center">
			<Heading level={2}>{title}</Heading>
			<Lead>14 días gratis, sin tarjeta. ¿Dudas? Escríbenos por <Contact />.</Lead>
			<Actions><StartLinks {prices} /></Actions>
		</Copy>
	</div>
</section>

<style>
	section {
		--fg: #fbf7f0;
		--fg-muted: #c9ddd9;
		--heading-section-measure: 18ch;

		margin-block-start: var(--space-16);
		background: #0b4a47;
		color: var(--fg);
		color-scheme: dark;
	}

	div {
		padding-block: var(--space-16) var(--space-24);
	}
</style>
