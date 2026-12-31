<script lang="ts">
import { type RoleRight, mayRole } from "#lib/utils/role-rights.js";

let { role }: { role: string } = $props();

const RIGHTS: [RoleRight, string][] = [
  ["takeOrders", "Atender conversaciones y registrar pedidos y pagos"],
  ["fulfilOrders", "Despachar pedidos"],
  ["editCatalog", "Editar el catálogo y el stock"],
  ["readReports", "Ver los reportes"],
  ["decideMoney", "Cancelar pedidos y decidir pagos"],
  ["manageCampaigns", "Crear y enviar campañas"],
  ["deleteCustomers", "Eliminar clientes"],
  ["tryAssistant", "Probar el asistente y ver su registro"],
  ["administer", "Administrar el equipo, los números y la configuración"],
];

const granted = $derived(RIGHTS.filter(([right]) => mayRole(role, right)));
const refused = $derived(RIGHTS.filter(([right]) => !mayRole(role, right)));
</script>

<div>
	<section>
		<h3>Puede</h3>
		<ul>
			{#each granted as [right, label] (right)}<li>{label}</li>{/each}
		</ul>
		{#if role === "sales_agent"}
			<p>Solo ve sus conversaciones, las que nadie atiende y los pedidos de ambas.</p>
		{/if}
	</section>

	{#if refused.length > 0}
		<section class="refused">
			<h3>No puede</h3>
			<ul>
				{#each refused as [right, label] (right)}<li>{label}</li>{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	div {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
		gap: var(--space-4) var(--space-8);
		font-size: var(--text-sm);
	}

	h3 {
		margin-block-end: var(--space-1);
		font-size: inherit;
		font-weight: var(--weight-medium);
	}

	ul {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	p {
		margin-block-start: var(--space-2);
	}

	p,
	.refused {
		color: var(--fg-muted);
	}
</style>
