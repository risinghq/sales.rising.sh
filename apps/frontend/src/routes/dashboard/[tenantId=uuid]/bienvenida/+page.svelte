<script lang="ts">
import { BUSINESS_KINDS, type BusinessKind } from "@vendeya/types";
import { Button, LinkButton } from "@risinghq/ui/svelte/button";
import { toast } from "@risinghq/ui/svelte/toast";
import { BUSINESS_KIND_PROFILES } from "#lib/catalog/business-kinds.js";
import Page from "#lib/components/shared/page.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import { businessPath } from "#lib/state/business.svelte.js";
import { fetchApi } from "#lib/utils/api.js";

/** "Otro" is the way out, so it sits apart from the kinds a shop recognises. */
const kinds = BUSINESS_KINDS.filter((kind) => kind !== "other");
const tour = [
  {
    title: "Tu cliente escribe por WhatsApp",
    body: "El asistente responde con tu catálogo: precios, fotos, variantes y stock.",
  },
  {
    title: "El asistente toma el pedido",
    body: "Pide los datos de entrega, separa el stock y ofrece tus métodos de pago.",
  },
  {
    title: "Tú respondes cuando hace falta",
    body: "Si el cliente pide una persona o el asistente no puede seguir, la conversación te espera en Conversaciones.",
  },
  {
    title: "Confirmas el pago y envías",
    body: "En Pedidos marcas el pago, el empaque y la entrega.",
  },
];

let isChosen = $state(false);
let isSaving = $state(false);

async function choose(kind: BusinessKind) {
  if (isSaving) return;

  isSaving = true;
  try {
    await fetchApi("/api/admin/business", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ business_kind: kind }),
    });
    await auth.loadTenants();
    isChosen = true;
  } catch {
    toast.error("No se pudo guardar. Intenta de nuevo.");
  } finally {
    isSaving = false;
  }
}
</script>

<Page title="Bienvenida" width="narrow">
	{#if !isChosen}
		<header>
			<h2>¿Qué vendes?</h2>
			<p>El catálogo se adapta: tallas para ropa, presentaciones para comida. Puedes cambiarlo luego en Configuración.</p>
		</header>

		<ul class="kinds">
			{#each kinds as kind (kind)}
				<li>
					<button type="button" onclick={() => choose(kind)}>
						{BUSINESS_KIND_PROFILES[kind].label}
						<small>{BUSINESS_KIND_PROFILES[kind].examples}</small>
					</button>
				</li>
			{/each}
		</ul>

		<Button variant="ghost" onclick={() => choose("other")}>Vendo otra cosa</Button>
	{:else}
		<header>
			<h2>Así funciona VendeYa</h2>
			<p>En Inicio verás los pasos que faltan para empezar a vender.</p>
		</header>

		<ol>
			{#each tour as { title, body } (title)}
				<li>{title}<small>{body}</small></li>
			{/each}
		</ol>

		<LinkButton variant="primary" href={businessPath()}>Ir a Inicio</LinkButton>
	{/if}
</Page>

<style>
	header {
		margin-block: var(--space-4) var(--space-6);
	}

	h2 {
		font-size: var(--text-2xl);
		font-weight: var(--weight-medium);
	}

	header p,
	small {
		color: var(--fg-muted);
	}

	small {
		display: block;
		font-size: var(--text-sm);
		font-weight: var(--weight-regular);
	}

	ul,
	ol {
		margin: 0 0 var(--space-4);
		padding: 0;
		list-style: none;
	}

	.kinds {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		gap: var(--space-2);
	}

	button {
		width: 100%;
		height: 100%;
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface-raised);
		font-weight: var(--weight-medium);
		text-align: start;

		&:hover {
			border-color: var(--border-strong);
			background: var(--surface-hover);
		}

		&:focus-visible {
			outline: var(--focus-width) solid var(--focus);
			outline-offset: var(--focus-offset);
		}
	}

	ol {
		border-block: 1px solid var(--border);
		counter-reset: step;

		& li {
			position: relative;
			padding: var(--space-3) var(--space-2) var(--space-3) var(--space-10);
			font-weight: var(--weight-medium);
			counter-increment: step;

			& + li {
				border-block-start: 1px solid var(--border);
			}

			&::before {
				position: absolute;
				inset-inline-start: var(--space-3);
				color: var(--fg-muted);
				font-variant-numeric: tabular-nums;
				content: counter(step);
			}
		}
	}
</style>
