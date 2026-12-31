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

const doneCount = $derived(steps.filter(({ isDone }) => isDone).length);
const next = $derived(steps.find(({ isDone }) => !isDone));
</script>

<RecordSection title="Pon a vender tu negocio" summary="{doneCount} de {steps.length} listos">
	<ol>
		{#each steps as step, index (step.href)}
			<li data-done={step.isDone || undefined} aria-current={step === next ? "step" : undefined}>
				<span class="mark" aria-hidden="true">
					{#if step.isDone}<Icon name="check" />{:else}{index + 1}{/if}
				</span>

				{#if step === next}
					<div class="next">
						<p>{step.label}<small>{step.hint}</small></p>
						<LinkButton variant="primary" href={businessPath(step.href)}>{step.action}</LinkButton>
					</div>
				{:else}
					<a href={businessPath(step.href)}>
						{step.label}
						{#if step.isDone}<span class="ui-visually-hidden">, listo</span>{/if}
					</a>
				{/if}
			</li>
		{/each}
	</ol>

	<p class="optional">
		Opcional: <a href={businessPath("/admin/users")}>invita a tu equipo</a>{#if !status.calidda_configured}{" o "}<a
			href={businessPath("/admin/settings")}>conecta el crédito de Cálidda</a
		>{/if}.
	</p>
</RecordSection>

<style>
	ol {
		margin: 0;
		padding: 0;
		border-block: 1px solid var(--border);
		list-style: none;
	}

	li {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		padding-inline: var(--space-2);

		& + & {
			border-block-start: 1px solid var(--border);
		}
	}

	.mark {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		margin-block-start: var(--space-3);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-full);
		color: var(--fg-muted);
		font-size: var(--text-xs);
		font-variant-numeric: tabular-nums;
	}

	.mark > :global(svg) {
		width: 0.75rem;
		height: 0.75rem;
	}

	[aria-current] .mark {
		border-color: var(--fg);
		color: var(--fg);
	}

	[data-done] .mark {
		border-color: transparent;
		background: var(--accent-soft);
		color: var(--accent);
	}

	li > a {
		display: flex;
		flex: 1;
		align-items: center;
		min-height: 2.75rem;
		color: var(--fg);
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}

	[data-done] > a {
		color: var(--fg-muted);
	}

	.next {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
		min-width: 0;
		padding-block: var(--space-3);

		& p {
			flex: 1 1 14rem;
			font-weight: var(--weight-medium);
		}
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: var(--text-sm);
		font-weight: var(--weight-regular);
	}

	.optional {
		margin-block-start: var(--space-3);
		padding-inline: var(--space-2);
		color: var(--fg-muted);
		font-size: var(--text-sm);

		& a {
			color: var(--fg);
			text-decoration: underline;
		}
	}
</style>
