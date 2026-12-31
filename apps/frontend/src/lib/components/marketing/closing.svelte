<script lang="ts">
import { Actions, Copy, Heading, Lead } from "@risinghq/ui/svelte/section";
import Contact from "./contact.svelte";
import StartLinks from "./start-links.svelte";

let { title, prices }: { title: string; prices?: boolean } = $props();
</script>

<!-- The end of a public page: the way in, on ink. -->
<section aria-label={title} data-theme="dark">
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
		margin-block-start: var(--space-16);
		background: #161618;
		color: var(--fg);
		color-scheme: dark;
	}

	div {
		padding-block: var(--space-24);
	}
</style>
