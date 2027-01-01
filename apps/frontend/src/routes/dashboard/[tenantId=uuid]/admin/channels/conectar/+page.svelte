<script lang="ts">
import { Note } from "@risinghq/ui/svelte/elements";
import { page } from "$app/state";
import ConnectWhatsApp from "#lib/components/admin/connect-whatsapp.svelte";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { signupProblem } from "#lib/utils/signup-problems.js";
import { SUPPORT } from "#lib/utils/support.js";

const problem = $derived(signupProblem(page.url.searchParams.get("problema")));
</script>

<Page
	title="Conecta tu WhatsApp"
	width="narrow"
	back={{ href: businessPath("/admin/channels"), label: "Números" }}
>
	<div class="page">
		{#if problem}
			<div role="alert"><Note tone="warning" title={problem.title}>{problem.text}</Note></div>
		{/if}
		<ConnectWhatsApp />

		<p class="help">
			¿Tu número es personal, o algo no sale?
			<a href="/ayuda/conectar-whatsapp" target="_blank" rel="noopener">Mira la guía</a> o
			<a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener">escríbenos</a>.
		</p>
	</div>
</Page>

<style>
	.page {
		display: grid;
		gap: var(--space-8);
		max-width: 38rem;
	}

	.help {
		color: var(--fg-muted);
		font-size: var(--text-sm);

		& a {
			color: var(--fg);
			text-decoration: underline;
		}
	}
</style>
