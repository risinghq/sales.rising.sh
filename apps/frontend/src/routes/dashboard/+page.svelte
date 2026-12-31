<script lang="ts">
import { Button } from "@risinghq/ui/svelte/button";
import { Badge } from "@risinghq/ui/svelte/elements";
import Entrance from "#lib/components/shared/entrance.svelte";
import PageTitle from "#lib/components/shared/page-title.svelte";
import { auth } from "#lib/state/auth.svelte.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const nothing = $derived(
  auth.isPlatformOperator
    ? "Todavía no hay negocios. Crea el primero en Negocios."
    : "Tu cuenta no pertenece a ningún negocio. Pide a quien lo administra que te invite.",
);
</script>

<PageTitle title="Elige un negocio" />

<Entrance title="Elige un negocio" lead={data.tenants.length ? undefined : nothing}>
	{#snippet corner()}<Button variant="ghost" onclick={() => auth.logout()}>Salir</Button>{/snippet}

	{#if data.tenants.length}
		<ul>
			{#each data.tenants as tenant (tenant.id)}
				<li>
					<a href="/dashboard/{tenant.id}">
						<span>{tenant.name}</span>
						{#if auth.isPlatformOperator && !tenant.ai_configured}
							<Badge tone="warning">Sin clave de OpenAI</Badge>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}

	{#snippet footer()}
		<p>Entraste como {auth.user?.email}</p>
		{#if auth.isPlatformOperator}
			<p><a href="/dashboard/negocios">Negocios</a> · <a href="/dashboard/reports">Reportes de la plataforma</a></p>
		{/if}
	{/snippet}
</Entrance>

<style>
	ul {
		margin: var(--space-4) calc(-1 * var(--space-3)) calc(-1 * var(--space-3));
		padding: 0;
		list-style: none;
	}

	li a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 2.75rem;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-md);
		color: var(--fg);
		text-decoration: none;

		&:hover {
			background: var(--surface-hover);
		}

		& > span:first-child {
			flex: 1;
			min-width: 0;
			font-weight: var(--weight-medium);
		}
	}

</style>
