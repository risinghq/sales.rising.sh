<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import { Note } from "@risinghq/ui/svelte/elements";
import { page } from "$app/state";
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
	<div class="guide">
		{#if problem}
			<div role="alert"><Note tone="warning" title={problem.title}>{problem.text}</Note></div>
		{/if}

		<p class="lead">
			Eliges tu número en una ventana de Meta y vuelves aquí. Desde ese momento el asistente
			responde a quien te escriba.
		</p>

		<section>
			<h2>¿Qué número vas a usar?</h2>
			<dl>
				<div>
					<dt>El que ya usas en WhatsApp Business</dt>
					<dd>
						Lo conservas en tu celular con tus chats. Cuando respondes desde ahí, el asistente te
						deja esa conversación.
					</dd>
				</div>
				<div>
					<dt>Un número nuevo</dt>
					<dd>
						Sirve cualquiera que reciba un SMS o una llamada y que no tenga WhatsApp. Atiendes solo
						desde este panel.
					</dd>
				</div>
			</dl>
		</section>

		<section>
			<h2>Cómo es</h2>
			<ol>
				<li>Entras con el Facebook que administra tu negocio.</li>
				<li>Eliges tu negocio, o lo creas ahí mismo.</li>
				<li>
					Eliges el número.
					<small>
						Si ya lo usas en WhatsApp Business, actualiza la app y ten el celular a la mano: vas a
						escanear un código.
					</small>
				</li>
				<li>Vuelves aquí con el número conectado.</li>
			</ol>
		</section>

		<div class="actions">
			<!-- A full page load: the address answers with a redirect to Meta. -->
			<LinkButton
				variant="primary"
				href={businessPath("/admin/channels/conectar/meta")}
				data-sveltekit-reload
			>
				Continuar con Meta
			</LinkButton>
			<LinkButton href={businessPath("/asistente/probar")}>Probar antes el asistente</LinkButton>
		</div>

		<p class="help">
			¿Tu número es personal, o algo no sale?
			<a href="/ayuda/conectar-whatsapp" target="_blank" rel="noopener">Mira la guía</a> o
			<a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener">escríbenos</a>.
		</p>
	</div>
</Page>

<style>
	.guide {
		display: grid;
		gap: var(--space-8);
		max-width: 38rem;
	}

	.lead {
		font-size: var(--text-lg);
		text-wrap: pretty;
	}

	h2 {
		margin-block-end: var(--space-3);
		font-size: var(--text-base);
		font-weight: var(--weight-medium);
	}

	dl {
		margin: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);

		& div {
			padding: var(--space-3) var(--space-4);
		}

		& div + div {
			border-block-start: 1px solid var(--border);
		}
	}

	dt {
		font-weight: var(--weight-medium);
	}

	dd {
		margin: 0;
		color: var(--fg-muted);
		text-wrap: pretty;
	}

	ol {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		counter-reset: step;
		list-style: none;
	}

	li {
		position: relative;
		padding-inline-start: 2.25rem;
		counter-increment: step;

		&::before {
			position: absolute;
			inset-block-start: 0;
			inset-inline-start: 0;
			display: grid;
			place-items: center;
			width: 1.5rem;
			height: 1.5rem;
			border-radius: var(--radius-full);
			background: var(--surface-active);
			color: var(--fg);
			font-size: var(--text-sm);
			font-variant-numeric: tabular-nums;
			content: counter(step);
		}
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		text-wrap: pretty;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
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
