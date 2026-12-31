<script lang="ts" module>
/** What `GET /api/admin/setup-status` answers. */
export type SetupStatus = {
  openai_configured: boolean;
  has_catalog: boolean;
  has_stock: boolean;
  has_payment_methods: boolean;
  tried_simulator: boolean;
  whatsapp_configured: boolean;
  calidda_configured: boolean;
  complete: boolean;
};
</script>

<script lang="ts">
import { LinkButton } from "@risinghq/ui/svelte/button";
import RecordSection from "#lib/components/shared/record-section.svelte";
import Icon from "#lib/components/ui/icon.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { SUPPORT } from "#lib/utils/support.js";

let { status }: { status: SetupStatus } = $props();

// The order is the path a new business takes: the assistant needs a key to
// think, a catalog to quote, stock to reserve and a way to be paid; the
// simulator proves them before a customer sees them, and only then does a
// number go live.
const steps = $derived([
  {
    isDone: status.openai_configured,
    label: "Conecta OpenAI",
    hint: "El asistente usa tu clave para entender y responder. OpenAI cobra por uso.",
    action: "Agregar clave",
    href: "/admin/settings",
  },
  {
    isDone: status.has_catalog,
    label: "Publica tu catálogo",
    hint: "Basta un producto activo con precio. Es lo que el asistente cotiza.",
    action: "Abrir catálogo",
    href: "/catalog",
  },
  {
    isDone: status.has_stock,
    label: "Registra tu stock",
    hint: "Sin stock, el asistente no puede tomar pedidos.",
    action: "Registrar stock",
    href: "/inventario",
  },
  {
    isDone: status.has_payment_methods,
    label: "Agrega cómo te pagan",
    hint: "Yape, transferencia o efectivo. El asistente los ofrece al cerrar un pedido.",
    action: "Agregar método",
    href: "/admin/orders",
  },
  {
    isDone: status.tried_simulator,
    label: "Prueba el asistente",
    hint: "Conversa con él como un cliente. No envía nada a nadie.",
    action: "Probar",
    href: "/asistente/probar",
  },
  {
    isDone: status.whatsapp_configured,
    label: "Conecta tu WhatsApp",
    hint: `Nosotros conectamos tu número de WhatsApp Business. Escríbenos al ${SUPPORT.phoneDisplay}.`,
    action: "Ver números",
    href: "/admin/channels",
  },
]);

const left = $derived(steps.filter(({ isDone }) => !isDone));
const done = $derived(steps.filter(({ isDone }) => isDone));
</script>

<RecordSection title="Pon a vender tu negocio" summary="{done.length} de {steps.length} listos">
	<div class="box">
		<div class="bar" aria-hidden="true">
			{#each steps as { href, isDone } (href)}<span data-done={isDone || undefined}></span>{/each}
		</div>

		<ol>
			{#each left as step, index (step.href)}
				<li aria-current={index === 0 ? "step" : undefined}>
					<span class="mark" aria-hidden="true"></span>
					{#if index === 0}
						<p>{step.label}<small>{step.hint}</small></p>
						<LinkButton variant="primary" href={businessPath(step.href)}>{step.action}</LinkButton>
					{:else}
						<a href={businessPath(step.href)}>{step.label}</a>
					{/if}
				</li>
			{/each}
		</ol>

		{#if done.length > 0}
			<p class="done">
				<Icon name="check" />
				<span>Listo:
					{#each done as { href, label }, index (href)}{index > 0 ? ", " : ""}<a href={businessPath(href)}>{label[0]?.toLowerCase()}{label.slice(1)}</a>{/each}
				</span>
			</p>
		{/if}
	</div>

	<p class="optional">
		Opcional: <a href={businessPath("/admin/users")}>invita a tu equipo</a>{#if !status.calidda_configured}{" o "}<a
			href={businessPath("/admin/settings")}>conecta el crédito de Cálidda</a
		>{/if}.
	</p>
</RecordSection>

<style>
	.box {
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	.bar {
		display: flex;
		gap: 2px;

		& span {
			flex: 1;
			height: 3px;
			background: var(--surface-active);

			&[data-done] {
				background: var(--accent);
			}
		}
	}

	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		min-height: 2.75rem;
		padding: var(--space-1) var(--space-4);

		& + & {
			border-block-start: 1px solid var(--border);
		}

		& p {
			flex: 1 1 14rem;
			font-weight: var(--weight-medium);
		}

		& a:not([data-slot]) {
			color: var(--fg);
			text-decoration: none;

			&:hover {
				text-decoration: underline;
			}
		}
	}

	[aria-current] {
		padding-block: var(--space-3);
	}

	.mark {
		flex: none;
		width: 1rem;
		height: 1rem;
		border: 1.5px dashed var(--border-strong);
		border-radius: var(--radius-full);
	}

	[aria-current] .mark {
		border-color: var(--accent);
		border-style: solid;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-weight: var(--weight-regular);
	}

	.done {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-block-start: 1px solid var(--border);
		background: var(--surface-sunken);
		color: var(--fg-muted);
		font-size: var(--text-sm);

		& > :global(svg) {
			margin-block-start: 0.15em;
			color: var(--accent);
		}

		& a {
			color: inherit;
			text-decoration: none;

			&:hover {
				text-decoration: underline;
			}
		}
	}

	.optional {
		margin-block-start: var(--space-3);
		color: var(--fg-muted);
		font-size: var(--text-sm);

		& a {
			color: var(--fg);
			text-decoration: underline;
		}
	}
</style>
